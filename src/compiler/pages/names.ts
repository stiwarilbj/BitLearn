import {
  boxes,
  branch,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  lesson,
  lines,
  links,
  loop,
  nest,
  note,
  page,
  parts,
  stack,
  states,
  steps,
  strip,
  table,
  talk,
  term,
  tiles,
  twig,
  versus,
  walk,
  type Told,
} from '../../read/model.ts'

export default {
  1739: lesson(
    [
      page(
        'Like scaffolding on a house',
        `While a house is being built, there’s scaffolding everywhere. It’s important, and when the walls stand, it comes down. Brackets are like that. They told the parser what belongs together. Now the tree says the same thing with its shape.

The tree that shows every rule and every comma is good for understanding a parser. For everything after it, it’s far too big. So compilers build a slim one, the abstract syntax tree or [[AST|ast]].`,
        twig(
          '(part (part (piece \\( (sum (sum (part (piece 2))) + (part (piece 3))) \\))) * (piece 4))::What the parser saw: 18 parts|(* (+ 2 3) 4)::What it keeps: 5 parts',
        ),
      ),
      page(
        'What stays, and what goes?',
        `Here’s a small loop, as the scanner hands it over. Tap its words to see which ones make it into the tree, and what becomes of the others.`,
        parts(
          'row',
          'repeat=It stays, but not as a word. It becomes the kind of the node.|3=It stays. It’s the first child of the loop.|{=It goes. The children of the loop show where the block begins.|flash=It stays: this is what happens in each round.|(2)=The number stays, the brackets go.|}=It goes, for the same reason as the other one.',
        ),
      ),
    ],
    [
      page(
        'The sign moves up',
        `In the big tree, the \`+\` was just a leaf between two numbers. In the slim one, it’s the boss: it stands on top, and its two sides hang below it. That’s handy, because whoever comes to this node knows right away what to do with its children.

You’ve seen in the simulator that \`(2 + 3) * 4\` and \`((2 + 3)) * (4)\` end up as the same tree. The compiler couldn’t tell you anymore how many brackets you wrote. For the machine code, it doesn’t matter.`,
        compare(
          'sum=“Here are three things. The middle one is a plus.”',
          '+=“I add my two children.”',
          twig('(sum 2 + 3)', '+'),
          twig('(+ 2 3)', '+'),
        ),
      ),
      page(
        'Different words, same tree',
        `Once only the meaning is left, comfort is cheap. A language can offer a nicer way to write something and turn it into the ordinary tree. Nobody after the parser has to know about it.`,
        flip(
          'You write=A shorter way to add to a variable. People like it.',
          'The tree says=The same as if you had written the long version. One little rule in the parser, and that’s all it takes.',
          code('gap += 2'),
          code('gap = gap + 2'),
        ),
      ),
    ],
    [
      page(
        'One thing you shouldn’t throw away',
        `Each part of the slim tree keeps a small note: the line and column it came from. The calculation doesn’t need it. But if something is wrong later, somebody will ask where, and “somewhere in your program” is a poor answer.

Tools that write text back need even more. A program that formats your code has to put the comments back in the right places, so it keeps those too. How much you throw away depends on what you want to do with the tree.`,
        table(
          'Who reads the tree?,What it needs/The compiler,Meaning and line numbers/A formatter,Also comments and blank lines/A teacher’s tool,Everything that was written',
        ),
      ),
    ],
  ),
  1740: lesson(
    [
      page(
        'Every desk takes the same walk',
        `The tree is there. What can you do with it? Calculate it, print it nicely, check it, turn it into machine code. That’s four jobs, and they have the same frame: start at the top, go to each child, and do your thing somewhere along the way.

The difference is in that “somewhere”. Do you do it when you arrive, or when you leave? It sounds like a detail, and it decides which jobs you can do.`,
        twig('(+ 1 (* 2 3))::On arrival: + 1 * 2 3|(+ 1 (* 2 3))::When leaving: 1 2 3 * +'),
      ),
      page(
        'Three orders for one tree',
        `The tree is always \`1 + 2 * 3\`. Choose when a parent gets its turn, and see what comes out.`,
        choose(
          'before its children|between them|after them',
          [
            'If a parent speaks {}, you get + 1 * 2 3. That’s good for copying a tree, or for printing it with indents.',
            'If a parent speaks {}, you get 1 + 2 * 3. That’s what we write by hand. But the brackets are lost, so careful with this one.',
            'If a parent speaks {}, you get 1 2 3 * +. Everything is ready when it’s needed. That’s the order for calculating.',
          ],
          (i) =>
            strip(
              ['+|1|*|2|3', '1|+|2|*|3', '1|2|3|*|+'][i],
              [
                [0, 2],
                [1, 3],
                [3, 4],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Children first, for a good reason',
        `You can’t add two numbers before you have them. So everything that’s *calculated* moves from the leaves to the root: values, types, and later, machine code.

Other things move the other way. Which names are known here? How deep are we? Which function are we in? A parent knows that before its children do, and passes it down. Most desks do both. On the way down, they carry what’s known, and on the way up, they bring back what they found.`,
        links(
          'The value of a sum|The type of a value|Which names are known|How deep it’s nested',
          'comes up from the leaves|goes down from the root',
          '0>0|1>0|2>1|3>1',
          'What?|Which way?',
        ),
      ),
      page(
        'The heavier side first',
        `In the simulator, you could save cups by starting on the right. There’s a simple rule behind it. Change the right side, and compare both ways.`,
        dial(
          'Cups for the right side',
          '1|2|*3|4',
          (n) =>
            `The left side needs 2 cups, and the right side needs {}. ${
              n === 2
                ? 'If both need the same, one more is unavoidable: **3 cups**, whichever you start with.'
                : n > 2
                  ? `Right first: **${n} cups**. Left first: **${n + 1} cups**, because its result has to wait in one.`
                  : 'Left first: **2 cups**. Right first: **3 cups**, because its result has to wait in one.'
            }`,
          (n) => ({
            art: 'columns' as const,
            unit: ' cups',
            say: 'Start with …',
            bars: [
              ['the left', String(Math.max(2, n + 1))],
              ['the right', String(Math.max(n, 3))],
            ] as [string, string][],
          }),
        ),
      ),
    ],
    [
      page(
        'Where do all these walks live?',
        `There’s a question that’s been splitting programmers for decades. Say you have ten kinds of nodes and eight jobs. Do you put the eight jobs into each kind of node? Or do you write one function per job, with ten cases in it?

With the first way, a new kind of node is easy to add, and a new job is work. With the second, it’s the other way around. Compilers mostly choose the second, since a language rarely changes, and somebody always has an idea for one more job. In books, you’ll find it under the name “visitor”.`,
        table(
          'What’s new?,Jobs inside the nodes,One function per job/A new kind of node,one new place,a case in every job/A new job,a change in every node,one new function!!',
        ),
      ),
    ],
  ),
  1741: lesson(
    [
      page(
        'There are two Millers in town',
        `In a small village, one “Miller” is enough. In a town, you’d ask which one, and people would tell you: the one on your street, of course. Programs work the same way. A name can exist many times, and the nearest one is meant.

The part of a program where a name can be used is its [[scope]]. In most languages, that’s the block in which it was made, with everything inside it.`,
        nest('The whole program: fog is 3|repeat: gap is 1|if: fog is 8. Here, fog means this one', 2),
      ),
      page(
        'Hide and seek',
        `An inner name can hide an outer one. That’s called [[shadowing]]. Walk through the program and see which \`fog\` counts in each place.`,
        walk(
          'Line 1=There’s one fog, and it’s 3.|Line 3=Still the same one. The block doesn’t have its own yet.|Line 4=Now it does. From here on, fog means 8.|Line 5=8 it is. The other one is still there, only hidden.|Line 7=The block is over. 3 is back, as if nothing had happened.',
          (i) =>
            code('let fog = 3\nif fog > 2 {\n  flash(fog)\n  let fog = 8\n  flash(fog)\n}\nflash(fog)', [
              [0, 2, 3, 4, 6][i],
            ]),
        ),
      ),
    ],
    [
      page(
        'Where it’s written, or who called?',
        `A function uses a name that isn’t its own. Where should the compiler look? There are two good ideas. Look *around the function*, at the place where it’s written. Or look at *whoever called it*.

The first is called static scoping, and nearly every modern language has it. The reason is simple: you can read the text and know what’s meant. With the second, called dynamic scoping, the answer depends on who calls, and that may be somebody who doesn’t exist yet.`,
        versus(
          'Where it’s written: You can see it in the text; The compiler knows it in advance; JavaScript, Python, C, Java',
          'Who called: It depends on the run; It’s looked up each time; Bash, and the early Lisps',
        ),
      ),
      page(
        'What Minnow does',
        `Minnow has a third answer, and it’s a strict one: a function sees nothing from outside at all. That was a decision, and it settles the argument.`,
        flip(
          'With fog from outside=Not allowed. A function in Minnow only knows its own names and what it was given.',
          'With fog handed over=Now you can see in the first line what the function depends on. It’s a bit more to type, and there are no surprises.',
          code('let fog = 2\nfn signal() {\n  flash(fog)      who’s fog?\n}', [2]),
          code('let fog = 2\nfn signal(fog) {\n  flash(fog)\n}\nsignal(fog)', [1]),
        ),
      ),
    ],
    [
      page(
        'The compiler draws the arrows',
        `When this desk is done, no name is just a word anymore. From every use, an arrow leads to the one place where the name was made. From here on, the desks could throw the names away and talk about “variable number 7”. Many do exactly that.

Such arrows are also what you use yourself, every day. “Go to definition” in your editor is a click on one of them.`,
        links(
          'line 4: flash(fog)|line 5: dark(gap)|line 6: flash(fog + gap)',
          'line 1: let fog = 3|line 2: let gap = 1',
          '0>0|1>1|2>0|2>1',
          'Used here|Made here',
        ),
      ),
    ],
  ),
  1742: lesson(
    [
      page(
        'A notebook about names',
        `Whenever the compiler meets a new name, it writes something down: what kind of thing it is, its type, and where it was made. This notebook is called the [[symbol table]], and practically every later desk looks into it.

The question is how to keep it, if the same name can mean several things and blocks begin and end all the time.`,
        table(
          'Name,What it is,Type,Line/fog,variable,int,1/warn,function,int → none,4/fog,parameter of warn,int,4',
        ),
      ),
      page(
        'One drawer per block',
        `A pile of drawers does the trick, one for each block that’s open at the moment. It has only four rules.`,
        parts(
          'stack',
          'A block begins=Put an empty drawer on top.|A new name=It goes into the top drawer. If it’s already in there, that’s a mistake: twice in the same block.|A name is used=Look from the top down. The first one you find is the right one.|A block ends=Take the top drawer away. All names in it are gone, and hidden ones are visible again.',
        ),
      ),
    ],
    [
      page(
        'Why the top-down order matters',
        `You’ve seen in Python what happens if you start at the bottom: an inner name would never win. It’s the search order that makes shadowing work. There’s no special rule for it anywhere, it just falls out.

By the way, this is the third time that a pile solves our problem. Brackets needed one, the parser needed one, and now names do. Whenever something is nested, the thing that was opened last is closed first. That’s what a pile is.`,
        tiles(
          'Brackets=The last one opened is closed first.|Rules=The last one begun is finished first.|Names=The newest drawer is thrown away first.',
        ),
      ),
      page(
        'Ten drawers are no problem. Are they?',
        `Looking through all drawers sounds slow. How bad is it? Say a big program uses names a million times, and each time, somebody has to go looking.`,
        dial(
          'Drawers per search',
          '1|3|*6|10',
          (n) =>
            `If a search opens {} drawers, that’s **${n} million** looks. At 20 nanoseconds each, it takes ${(n * 0.02).toFixed(2)} seconds.`,
          (n) => ({
            art: 'columns' as const,
            unit: ' s',
            say: 'A million names',
            bars: [
              ['a pile of drawers', (n * 0.02).toFixed(2)],
              ['a list per name', '0.02'],
            ] as [string, string][],
          }),
        ),
      ),
    ],
    [
      page(
        'The other way to file it',
        `Compilers that care about every millisecond turn the furniture around. They keep *one* big table, and for each name, a little pile of its meanings. The newest is on top, so a search is always one look.

The price comes at the end of a block. You can’t just throw a drawer away now. You have to remember which names were made in this block, and take the top one off each of their piles. It’s the same information, sorted by name and not by block.`,
        table(
          'Name,Its pile, newest first/fog,8 (line 4) → 3 (line 1)/gap,1 (line 2)/turns,–'.replace(
            ', newest',
            ' newest',
          ),
        ),
      ),
    ],
  ),
  1743: lesson(
    [
      page(
        'The letter with a stranger in it',
        `“I met Nuri at the harbor, and we talked for hours.” If you’ve never heard of Nuri, you stop. Two pages later, you learn that Nuri is the new captain. Did the writer make a mistake? That depends on what you expect: may a name appear before it’s explained?

Languages have different opinions about that. And behind each of them is a decision about how often the compiler reads your file.`,
        talk('ping: Call pong!|compiler: Who’s pong?|ping: You’ll see. It’s further down.'),
      ),
      page(
        'Once or twice?',
        `When C was made, memory was tiny. The compiler read the text from top to bottom, wrote out the result as it went, and forgot most of it.`,
        flip(
          'Once=Each function has to be known before it’s called. That saves memory and time, and the work is left to you.',
          'Twice=First, it collects all function names. Then it reads the bodies, and knows everyone. The order in the file doesn’t matter.',
          steps('read ping|who’s pong?|stop'),
          steps('collect: ping, pong|read ping: pong is known|read pong: ping is known'),
        ),
      ),
    ],
    [
      page(
        'The knot that can’t be sorted out',
        `Usually, you could just write the functions in the right order: first the ones that are called, then those that call them. But if \`ping\` calls \`pong\` and \`pong\` calls \`ping\`, there’s no right order. You’ve seen it in the simulator: one was always too early.

That’s what the announcement is for, the [[forward declaration]]. It says what the function is called and what it takes, and that’s all somebody needs to call it. What it *does* can wait.`,
        states(
          'night:0:0|ping:1.6:0|pong:3.2:0|signal:1.6:1.2',
          'night>ping calls|ping>pong calls|pong>ping calls|ping>signal calls',
          'ping pong',
          'ping and pong form a circle',
        ),
      ),
      page(
        'What about variables?',
        `For functions, “somewhere in this file” is fine. For variables, most languages say no: first the variable, then the lines that use it. Here’s why there’s a difference.`,
        choose(
          'a function|a variable|a variable in a function that runs later',
          [
            'Using {} before its line is no problem in JavaScript, Python and Java. By the time anything runs, it’s there.',
            'Using {} before its line makes no sense: it has no value yet. JavaScript stops with an error, and so does Minnow.',
            'Using {} is a borderline case. The compiler can’t always know when the function will be called. So JavaScript checks it while running.',
          ],
          (i) =>
            code(
              [
                'signal()\n\nfn signal() {\n  flash(1)\n}',
                'flash(fog)        no value yet\n\nlet fog = 3',
                'const later = () => fog\n\nlet fog = 3\nlater()           fine by now',
              ][i],
              [[0], [0], [0]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What Minnow does with it',
        `Minnow’s first desk for names goes through the file twice. The first round is very short: it only looks at lines that begin with \`fn\`. It’s one of those decisions that cost the compiler almost nothing, and save the people who use it a small annoyance every day.

If you’re building a language yourself, that’s a good question to ask at every corner. Who’s going to do this work, one program once, or every person each time?`,
        code(
          'signal(2)\n\nfn signal(turns) {\n  repeat turns {\n    flash(1)\n    dark(1)\n  }\n}',
          [0, 2],
          'Called in line 1, written in line 3. Minnow is fine with it.',
        ),
      ),
    ],
  ),
  1744: lesson(
    [
      page(
        'Somebody leaves, and takes something along',
        `When a function is done, its variables are thrown away. That’s the rule, and it’s a good one. But what if the function *gives back a function*, and that one still needs one of the variables?

Then the variable goes along, like something packed for a trip. The function and its luggage together are called a [[closure]]. You use them all the time in JavaScript, whenever you write \`() => …\` and mention something from outside.`,
        nest('makeCounter: done, and gone|count: still needed|() => ++count: carries it along', 1),
      ),
      page(
        'What the compiler has to notice',
        `The variables of a function normally live on a pile that’s cleared when the function ends. So the compiler has to spot the ones that will be needed for longer.`,
        walk(
          'Find=For each inner function: which names does it use that aren’t its own?|Move=Those variables go to a place that isn’t cleared, the heap.|Pack=The function gets a hidden pocket with the addresses of these variables.|Call=When it’s called, it looks into its pocket. For the rest of the program, it’s a function like any other.',
          (i) =>
            code('function makeCounter() {\n  let count = 0\n  return () => ++count\n}', [
              [2, 1, 2, 2][i],
            ]),
        ),
      ),
    ],
    [
      page(
        'The classic: 3, 3, 3',
        `Many people have written the loop from the simulator, expected 0, 1, 2, and got the same number three times. It isn’t a bug. All three functions have the *same* variable in their backpack, and when they’re called, the loop is over and it’s 3.

So which way is right? A copy would fix it. But if two functions share a counter, a copy would break *that*. That’s why languages came up with a new variable for each round: \`let\` does that in JavaScript. In Go, people stumbled over it for more than ten years. Version 1.22 changed it in 2024.`,
        boxes(
          'lamp 1: () => i|lamp 2: () => i|lamp 3: () => i|i: = 3',
          'lamp 1>i|lamp 2>i|lamp 3>i',
          'i',
          'Three backpacks, one variable',
        ),
      ),
      page(
        'The variable, or its value?',
        `Languages disagree about what gets packed: the name itself, or only what it stood for at that moment. You’ll meet both kinds, and neither of them is wrong.`,
        flip(
          'The variable=JavaScript, Python, Swift: if it changes later, the function notices. Two functions can share it.',
          'A copy of the value=Java, and C++ if you ask for it: nothing can change behind your back. Java even insists that the variable never changes at all.',
          code('let gap = 1\nconst ask = () => gap\ngap = 5\nask()      gives 5', [3]),
          code('int gap = 1;\nauto ask = [gap] { return gap; };\ngap = 5;\nask();     // gives 1', [3]),
        ),
      ),
    ],
    [
      page(
        'A small price for something big',
        `A plain call knows where to jump. A closure takes a bit more: a place on the heap when it’s made, a look into the pocket when it’s called, and somebody has to clean up when nobody needs it anymore.

Compilers do what they can. If the inner function never leaves the outer one, its variables can stay on the pile, and there’s no pocket. And for that, they have to find out whether something “escapes”. It’s the first time that we ask what a program *could* do. There’s a whole unit about that later.`,
        branch(
          'Can the inner function outlive the outer one?{no~Leave it on the pile. Free of charge;yes, or maybe~Move it to the heap}',
        ),
      ),
    ],
  ),
  1745: lesson(
    [
      page(
        'The only part that people read',
        `Most of a compiler’s work is invisible. What people see are the error messages, often dozens of times a day. For somebody who’s learning, they’re half of the language.

And for decades, they were written by people who thought about the compiler, and not about the reader. “Unexpected token” is correct. It’s also what a parser feels, and not what somebody at a keyboard needs to know.`,
        term(
          'minnow',
          '$ minnow lamp.mn\n! error 104: unresolved symbol\n$ minnow lamp.mn\n! line 7: Nothing here is called fgo.\n  7 | flash(fgo)\n    |       ^^^\nDid you mean fog?',
          [3],
        ),
      ),
      page(
        'What belongs into a good message',
        `Think of a friend who looks over your shoulder while you’re stuck. What would they say, and in which order?`,
        parts(
          'stack',
          'What=“Nothing here is called fgo.” In words that appear in your program, not in the compiler.|Where=“Line 7, right here.” With the line itself, and a mark under the exact place.|Why=“flash needs an int, but this is a text.” What was expected, and what was found.|What now=“Did you mean fog?” Only if there’s a good guess. Otherwise it’s better to say nothing.',
        ),
      ),
    ],
    [
      page(
        'Slips have a pattern',
        `Fred Damerau looked at misspelled words in the early 1960s. About 80% had just one mistake: a letter was missing, there was one too many, one was wrong, or two neighbors had changed places. That’s why the simulator was happy when you counted a swap as one slip.

The number of such steps between two words is the [[edit distance]]. The compiler compares your word with all names it knows, and that’s where the symbol table comes in handy again. If one of them is close enough, it asks. How close? In relation to the length: two slips in ten letters are a typo. In two letters, it’s another word.`,
        code(
          'flash → flsh    one is missing\nflash → flassh  one too many\nflash → flabh   one is wrong\nflash → falsh   two are swapped',
        ),
      ),
      page(
        'Point at the cause, not at the symptom',
        `Sometimes, the place where it hurts isn’t the place where it went wrong. A good message shows both, so that you don’t have to search.`,
        flip(
          'Only the symptom=Correct, and it’ll take you a while. Line 9 looks fine, and it is fine.',
          'With its cause=A second mark at another line. The compiler knew that all along, since it’s in its notebook.',
          term(
            'minnow',
            '! line 9: + needs an int, but this is a text.\n  9 | flash(fog + 1)\n    |       ^^^',
            [0],
          ),
          term(
            'minnow',
            '! line 9: + needs an int, but this is a text.\n  9 | flash(fog + 1)\n    |       ^^^\n  2 | let fog = "3"\n    |           --- it became a text here',
            [0, 3],
          ),
        ),
      ),
    ],
    [
      page(
        'The compiler as a helpful colleague',
        `In 2015, the makers of the language Elm wrote an article about friendlier error messages. The people behind Rust liked it and rebuilt theirs. By now, many have followed: GCC and Clang underline and suggest, and since version 3.10, Python asks “Did you mean?”.

It takes work, and it’s never finished. In good projects, a confusing message counts as a bug. Somebody misunderstood it, so it gets rewritten.`,
        cheat(
          'Before you write an error message',
          'Whose words? The reader’s, not the compiler’s|One mistake? Then one message|Do I know the place? Show the line and mark it|Do I know the cause? Show that line, too|Do I have a good guess? Offer it, but don’t just do it',
        ),
      ),
    ],
  ),
  1746: lesson(
    [
      page(
        'Forty files, one bad name',
        `Months ago, somebody called a variable \`tmp2\`. Now it’s used everywhere, and nobody wants to touch it. Not because typing is hard. Because it’s hard to find *all* the places, and *only* those.

For a text editor, a program is a long row of letters. It can find t-m-p-2. Whether the one in line 80 is the same as the one in line 900, it can’t know. For that, you need everything this unit was about.`,
        strip(
          'fog|=|fog|+|foggy|“fog”|fog',
          [0, 2],
          'the one we mean||also ours||another name|a text|a comment',
        ),
      ),
      page(
        'How the compiler does it',
        `With the notebook and its arrows, it’s nearly easy. There are five steps, and only the last one touches your text.`,
        walk(
          'Click=You click on the name in line 6. The tree knows which node is at this place.|Follow the arrow=The arrow leads to line 1. That’s where it was made.|Collect=Which other uses have an arrow to line 1? Those are the ones.|Check=Would the new name collide with another one, anywhere on the way?|Change=Only now does it change the text, in all places at once.',
          (i) =>
            code(
              'let fog = 3\nfn warn(fog) {\n  flash(fog)\n}\nrepeat 2 {\n  flash(fog)\n}',
              [[5], [0], [0, 5], [0, 5], [0, 5]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Every place right, and still wrong',
        `That was the nasty part of the simulator. You changed exactly the right three places, and the program compiled. But inside the loop, there already was a \`gap\`. Your new name ran into its scope and got caught.

Programmers call this “capture”. It’s sneaky, because there’s no error message. So a good tool doesn’t only ask “is this name taken?”. It draws the arrows again after the change and compares: does every use still lead to the same place?`,
        compare(
          'Before=flash(fog) leads out of the loop, to line 1.',
          'After=flash(gap) leads to the neighbor above it. Same place, other variable.',
          code('let fog = 3\nrepeat 2 {\n  let gap = 1\n  flash(fog)\n}', [0, 3]),
          code('let gap = 3\nrepeat 2 {\n  let gap = 1\n  flash(gap)\n}', [2, 3]),
        ),
      ),
      page(
        'Ten editors, ten languages',
        `Such a tool is work. And for a long time, every editor needed its own one for every single language.`,
        flip(
          'Everyone for themselves=Ten editors and ten languages make a hundred plugins. Most of them were never written.',
          'One common way to talk=Since 2016, there’s an agreement. Ten editors and ten languages make twenty parts, and they all fit together.',
          table('Editors,Languages,Plugins to write/10,10,100 of them'),
          table('Editors,Languages,Plugins to write/10,10,10 + 10 = 20'),
        ),
      ),
    ],
    [
      page(
        'The compiler moves into the editor',
        `The agreement is called the Language Server Protocol. In the background, a program is running that knows the language. That’s the [[language server]]. The editor tells it what you type, and asks: What’s this? Where is it used? What could come next?

So the first half of a compiler is always awake now. Words, tree, names, types: it does all that while you type, many times a minute. Only the second half, with the machine code, waits until you press Run. We’re on our way there. Before that, one more question about meaning: do these things fit together at all?`,
        cheat(
          'The tree and its names',
          'Slim tree: Only what matters, plus line numbers|Walks: Down with what’s known, up with what’s found|Scope: The nearest name counts|Drawers: Newest on top, search from there|Too early? Read twice, or announce it|Backpack: What an inner function takes along|Rename: Follow the arrows, not the letters',
        ),
      ),
    ],
  ),
} as Record<number, Told>
