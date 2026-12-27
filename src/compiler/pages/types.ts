import {
  balance,
  cheat,
  choose,
  code,
  compare,
  dial,
  flip,
  formula,
  lesson,
  links,
  page,
  parts,
  shelf,
  story,
  strip,
  table,
  talk,
  twig,
  versus,
  waffle,
  walk,
  type Told,
} from '../../read/model.ts'

export default {
  1747: lesson(
    [
      page(
        'Just numbers, said the computer',
        `In 1999, NASA lost a probe on its way around Mars. One team had calculated in pounds, the other one expected newtons. For the software, both were just numbers, and numbers fit together. The probe came too close to the planet and was gone.

A type is a label that says what a value *means*: a number, a text, yes or no. With labels, somebody can check whether things fit, before it matters.`,
        links(
          '4.45|true|“three”|[1, 2, 1]',
          'int|bool|text|list',
          '1>1|2>2|3>3',
          'A value|Its label',
          [0],
        ),
      ),
      page(
        'What’s three plus true?',
        `There’s no right answer, and languages have very different ones. Pick a language, and see what its designers thought was the most useful.`,
        choose(
          'C|JavaScript|Python|Minnow',
          [
            'In {}, it’s 4. True is the number 1, more or less, and nobody asks any questions.',
            'In {}, it’s 4 as well. And `3 + "true"` is the text “3true”. It always finds something.',
            'In {}, it’s 4 again, but `3 + "true"` stops the program with an error.',
            'In {}, there’s no answer. The program doesn’t start, and you’re told which line to look at.',
          ],
          (i) =>
            code(
              [
                '3 + true      →  4',
                '3 + "true"    →  "3true"',
                '3 + "true"    →  TypeError',
                '3 + true      →  line 1: + needs an int',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Before, or while?',
        `Some languages check in advance, and the program only starts if everything fits. That’s [[static typing]]. Others carry the label along with every value, and look at it when it’s used. That’s [[dynamic typing]].

The first is like checking your bags at home. The second is like noticing at the border that your passport is missing. You save a minute in the morning, and most days, nothing happens.`,
        versus(
          'Static: Before the first run; Finds mistakes on roads nobody takes; No checks later, so it’s faster; Sometimes too careful',
          'Dynamic: While it’s running; Finds what really happens; A look at the label each time; Quick to try things out',
        ),
      ),
      page(
        'Why it says no to a good program',
        `In the simulator, a program was rejected although all ten nights went well. Isn’t that unfair? Look at it from the compiler’s side.`,
        flip(
          'What we know=The fog is never above 20. So the wrong line never runs, and the program is harmless.',
          'What it knows=There’s an if, and a wrong line behind it. Can fog be above 20? It can’t know in general, for any program. So it assumes the worst.',
          code('if fog > 20 {        never true\n  flash("long")\n}', [0]),
          code('if fog > 20 {        maybe?\n  flash("long")      wrong, if we get here\n}', [1]),
        ),
      ),
    ],
    [
      page(
        'Types, but only where you want them',
        `The border between the two camps has become blurry. TypeScript puts types on JavaScript, and Python has had notes for types since 2015. You can write them where they help, and leave them out where they don’t.

Does it pay off? In 2017, researchers took bugs from JavaScript projects and tried whether TypeScript would have caught them. The answer was: about 15 out of 100. That’s not a miracle. It’s also 15 fewer bugs, for something that never gets tired.`,
        waffle('A type would have caught it:15|Nobody would have noticed:85'),
      ),
    ],
  ),
  1748: lesson(
    [
      page(
        'Ask the leaves first',
        `How does the compiler find out the type of something like \`fog + 1 > size(gaps)\`? You know the way already, because it’s the same as for calculating: from the leaves up. A number is an int, that’s easy. A name? The notebook knows. And then, one level higher, there’s a rule for each sign.

It doesn’t need to know a single value for that. Whether the fog is 3 or 300, plus gives you an int.`,
        twig(
          '(> (+ fog:_int 1:_int) (size gaps:_list))::fog, 1 and gaps are leaves. Everything else follows.',
        ),
      ),
      page(
        'Every sign has a contract',
        `“Give me two of these, and you’ll get one of those.” That’s how each sign works. Tap one to read its contract.`,
        parts(
          'grid',
          '+=Two ints go in, and an int comes out.|>=Two ints go in, and a bool comes out. That’s where numbers turn into yes or no.|&&=Two bools go in, and a bool comes out.|equals=Any two of the same kind go in, and a bool comes out.|size=A list goes in, and an int comes out.|flash=An int goes in, and nothing comes out. Only light.',
        ),
      ),
    ],
    [
      page(
        'Where the message comes from',
        `Say somebody writes \`fog + windy\`. The leaves are fine: an int and a bool. At the plus, the contract isn’t met, and that’s exactly where the message is born. “+ needs an int, but this is a bool.”

So a good message comes for free. The compiler knows which part it’s looking at, what it expected and what it got. And after that? It pretends that the plus was an int all the same, and goes on. Otherwise, everything above it would complain, too.`,
        twig(
          '(&& (> (+ fog windy) 3) calm)::The plus is wrong. The parts above it can still be checked.',
          '+',
        ),
      ),
      page(
        'Not only values',
        `Lines have rules, too, and some of them make a promise. Take a walk through a small function and see what gets checked.`,
        walk(
          'Line 1=turns is an int, and it promises to give an int back. That’s written down first, so that others can call it.|Line 2=total starts with 0, so it’s an int from now on.|Line 3=repeat needs an int. turns is one.|Line 4=total + turns is an int, and total is one. They fit.|Line 6=It promised an int, and total is an int. Promise kept.',
          (i) =>
            code(
              'fn add(turns: int) -> int {\n  let total = 0\n  repeat turns {\n    total = total + turns\n  }\n  return total\n}',
              [[0, 1, 2, 3, 5][i]],
            ),
        ),
      ),
    ],
    [
      page(
        'What the labels are good for later',
        `The check is only half of the story. The same \`+\` means very different things for the machine: adding two whole numbers, adding two decimals, or copying two texts into a new place. Without the type, the last desk wouldn’t know which command to pick.

The label also says how much room a value needs, and where the next one in a list begins. That’s why old C compilers insisted on types long before anybody talked about safety. They simply had to know.`,
        table(
          'a + b for …,What the machine does/two ints,one ADD!!/two decimals,one FADD on another part of the chip/two texts,make room and copy both'.replace(
            'FADD, another',
            'FADD on another',
          ),
        ),
      ),
    ],
  ),
  1749: lesson(
    [
      page(
        'The compiler is watching',
        `“Pass me the salt and sit down.” Nobody told you that there’s a chair, but now you know. We constantly learn things that nobody says. Compilers can do that, too.

If you write \`let fog = 3\`, it’s silly to add that fog is an int. It’s obvious. If the compiler works out the types by itself, that’s called [[type inference]]. You get the safety, and don’t have to do the paperwork.`,
        talk(
          'you: let fog = 3|compiler: So fog is an int.|you: I didn’t say that.|compiler: You didn’t have to.',
        ),
      ),
      page(
        'What gives a type away?',
        `The value isn’t the only clue. How something is *used* says just as much. Tap a line to see what it gives away.`,
        parts(
          'stack',
          'if ready {=Behind if, there must be a yes or no. So ready is a bool.|gap + 1=You can only add to a number. So gap is an int.|size(boats)=Only lists have a size here. So boats is a list.|name compared with “Ada”=Both sides have to be the same kind. So name is a text.|return gap=The function gives back whatever gap is. If we know one, we know the other.',
        ),
      ),
    ],
    [
      page(
        'Clues can contradict each other',
        `What if one line says “int” and another one “bool”? Then something’s wrong, and the compiler has found a mistake without knowing a single type in advance.

There’s only one catch. It doesn’t know *which* of the two lines is the wrong one. It’ll usually blame the second, just because it came second. If a message about types seems crazy, look at the first place, too. The mistake is often there.`,
        code(
          'fn long(fog) {\n  flash(fog)        so fog is an int\n  if fog {          so fog is a bool\n    dark(1)\n  }\n}',
          [1, 2],
          'One of these two lines is a mistake. Which one?',
        ),
      ),
      page(
        'How far should it go?',
        `Some languages guess only inside a function. Others could do it for the whole program. Both work, and each has its fans.`,
        flip(
          'Only inside=Rust, Swift, Go: you write the types of a function’s inputs and outputs. Everything within follows from it. A mistake stays where it was made.',
          'Everything=Haskell and OCaml: you could leave out every single type. Still, most people write them for functions, because it’s good to read.',
          code('fn add(fog: int, gap: int) -> int {\n  let both = fog + gap\n  return both\n}', [0]),
          code('add fog gap =\n  let both = fog + gap\n  in both', []),
        ),
      ),
    ],
    [
      page(
        'What’s left can be anything',
        `Sometimes, a question mark survives all clues. Think of a function that gives back what it was given: it never adds, never compares, never looks inside. So it doesn’t matter what it is.

That isn’t a gap in our knowledge. It’s a discovery! This function works for *every* type, and the compiler found that out by itself. We’ll write it as a letter: whatever goes in, the same thing comes out. In two lessons, we’ll see what the machine makes of it.`,
        table('Function,Its type/x => x + 1,int → int/x => x,a → a!!/size,list → int'),
      ),
    ],
  ),
  1750: lesson(
    [
      page(
        'You’ve done this at school',
        `“x + 3 = 5. What’s x?” You put something unknown on paper, wrote down what you know about it, and solved it. Types work the same way, except that the unknowns aren’t numbers.

So for \`f(x)\`, the compiler writes: f is something that takes an x. Whatever type x has, f’s input has the same. That’s one equation. Each call gives another one.`,
        formula('a:what f is|=|b:what x is|→|c:what comes out'),
      ),
      page(
        'Solving, step by step',
        `The function is \`x => f(x) + 1\`, and we don’t know anything about \`f\` or \`x\` yet. Five steps, and only one letter is left.`,
        walk(
          'Name them=f is a, x is b, and the call gives c.|From the call=a must be an arrow: b goes in, c comes out.|From the plus=The result is added to 1, so c is an int.|Fill it in=Wherever there’s a c, write int.|What’s left=b can be anything. f has to take the same thing.',
          (i) =>
            code(
              [
                'f : a\nx : b\nf(x) : c',
                'a = b → c',
                'a = b → c\nc = int',
                'a = b → int',
                'f : b → int\nx : b\nx => f(x) + 1 : b → int',
              ][i],
              [[], [0], [1], [0], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Making two things equal',
        `Every step is one question: what must be true so that these two types are the same? That’s called [[unification]], and there are only four cases. If both are equal already, you’re done. If one is a letter, it becomes the other. If both are arrows, compare what goes in and what comes out. And if they’re different, say int and bool, there’s a mistake.

Alan Robinson described this in 1965, for proving theorems with a computer. It wasn’t made for types at all.`,
        cheat(
          'Make them equal',
          'int = int: Fine, nothing to do|a = int: From now on, a is int|a → b = int → c: So a = int, and b = c|int = bool: A mistake',
        ),
      ),
      page(
        'The answer that never ends',
        `What’s the type of \`x => x(x)\`? The simulator gave up. Here’s what happens if you don’t. Fill in the answer again and again.`,
        dial(
          'How often you fill it in',
          '1|*2|3|4',
          (n) =>
            `x takes an x. So its type is a = a → b. If you fill that in {} ${n === 1 ? 'time' : 'times'}, there’s still an a in it, and the answer has **${(n + 1) * 2 - 1} parts**.`,
          (n) => ({
            art: 'code' as const,
            lines: [Array.from({ length: n }).reduce<string>((s) => s.replace('a', '(a → b)'), 'a')],
            hot: [],
            caption: 'It gets longer each time.',
          }),
        ),
      ),
    ],
    [
      page(
        'A program that finds types like a detective',
        `Roger Hindley and Robin Milner discovered independently how to turn this into a complete method. Milner built it into the language ML in the 1970s. It has a property that’s hard to believe: it always finds an answer if there is one, and it’s always the most general one.

So if it says \`(a → b) → (b → c) → a → c\`, there’s no better answer. Nobody could make this function work for more types than that. It’s the reason why people who write Haskell or OCaml say: “If it compiles, it usually works.”`,
        table(
          'You write,It finds/f => x => f(x),(a → b) → a → b/f => x => f(f(x)),(a → a) → a → a/f => g => x => g(f(x)),(a → b) → (b → c) → a → c',
        ),
      ),
    ],
  ),
  1751: lesson(
    [
      page(
        'One recipe for all sizes',
        `“Take the first one from the row.” It doesn’t matter whether there are cups, books or people in the row. In code, you’d like to write that only once as well. \`first\` for a list of ints, \`first\` for a list of texts: it’s the same idea.

A function that leaves its type open is called [[generic]]. For you, it’s one text. For the machine, it’s a problem. An int takes 8 bytes, a yes or no takes one. How far is it to the next one in the list?`,
        shelf('int:8|int:8|int:8|bool:1|bool:1|bool:1'),
      ),
      page(
        'Two answers',
        `Either the compiler makes a machine for each size, or it packs everything into boxes that all have the same size.`,
        flip(
          'A copy for each type=Every copy knows its size and is as fast as if you’d written it by hand. But ten types make ten copies. C++ and Rust do this.',
          'Boxes=A list holds only addresses, and all addresses have the same size. One function is enough for everything. But to get at a number, you have to open its box. Java does this.',
          links(
            'first(list of a)',
            'first for int|first for bool|first for text',
            '0>0|0>1|0>2',
            'You write|The machine gets',
          ),
          links(
            'list of int|list of bool|list of text',
            'first, for boxes',
            '0>0|1>0|2>0',
            'Your lists|One function',
          ),
        ),
      ),
    ],
    [
      page(
        'Fast, small, or quickly built?',
        `Copies are fast to run and slow to build, since the compiler has to work on each of them. That’s one of the reasons why big C++ projects take so long. Boxes are small and quickly built, and every number pays for it with a detour through memory.

C# takes the middle road, and the simulator showed why it’s a good one. A text or a list is only an address anyway, so one version can serve all of them. Numbers get their own copies.`,
        table(
          'Way,Code,Speed,Used by/Copies,a lot,best,C++ and Rust/Boxes,little,slow for numbers,Java/Both,medium,nearly the best!!,C#',
        ),
      ),
      page(
        'What you may ask of an “anything”',
        `Not every function works for every type. To find the biggest one, you have to be able to compare. So the function has to say what it needs.`,
        choose(
          'the first one|the biggest one|the sum',
          [
            'For {}, nothing is needed. It’s taken out and handed over, whatever it is.',
            'For {}, two of them must be comparable. So the function says: “any type that has an order”.',
            'For {}, you must be able to add them, and there has to be a zero to start with.',
          ],
          (i) =>
            code(
              [
                'fn first(list of a) -> a',
                'fn biggest(list of a) -> a\n  where a can be compared',
                'fn sum(list of a) -> a\n  where a can be added',
              ][i],
              [[], [1], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Java forgets, and that has a history',
        `When Java got generics in 2004, there were already billions of lines of Java out there. Old programs had to keep working, together with new ones. So the compiler checks your types carefully, and then *erases* them. At run time, a list of ints and a list of texts are both just lists.

That’s why you can’t ask a Java list what it’s a list of. It isn’t a slip, it was the price for not leaving anybody behind. Language design is often like that: the best answer today depends on what you promised yesterday.`,
        story(
          'You write=List of Integer, List of String.|The compiler checks=No text gets into the list of numbers.|It erases=Both become a plain List of objects.|At run time=Nobody can tell them apart anymore.',
        ),
      ),
    ],
  ),
  1752: lesson(
    [
      page(
        'May I bring my dog?',
        `The sign says “animals welcome”. You have a dog. No problem: a dog *is* an animal. Whatever people expect from an animal, a dog can do it. The other way around, it doesn’t work. If somebody needs a dog, not every animal will do.

If one type can stand in for another, it’s a [[subtype]]. The test is always the same: does it keep every promise that the other one makes?`,
        twig('(animal (dog puppy) cat)::Whoever is further down can stand in for those above.'),
      ),
      page(
        'So a list of dogs is a list of animals?',
        `It sounds logical. Whether it’s true depends on what you do with the list. Rex and Bo are in it, and both are dogs.`,
        flip(
          'Only looking=You take somebody out of the list and get an animal. It’s a dog, and that’s fine. A list for reading behaves like its contents.',
          'Also adding=Somebody puts a cat in, since it’s a list of animals. And now there’s a cat among your dogs. A list for writing must match exactly.',
          strip('Rex|Bo', [0]),
          strip('Rex|Bo|Mia the cat', [2]),
        ),
      ),
    ],
    [
      page(
        'Turned upside down',
        `Somebody is looking for a person who can wash *dogs*. You know someone who washes *any animal*. Perfect, even better! But a person who only does puppies wouldn’t be enough.

So for things that *take* something, the rule is reversed: the one who accepts more fits where less is asked for. That’s the part where most people have to think twice. It has a scary name, [[contravariance|variance]], and it’s nothing more than this.`,
        table(
          'Somebody wants,You have,Fits?/a dog,a puppy,yes/somebody who washes dogs,somebody who washes puppies,no/somebody who washes dogs,somebody who washes animals,yes!!',
        ),
      ),
      page(
        'A bug with a birthday',
        `Java’s arrays allow what shouldn’t be allowed. Its makers knew that, and they had a reason. Here’s how it happened.`,
        walk(
          'The wish=In 1995, there were no generics yet. People wanted one function that sorts any array.|The trick=So an array of dogs may be used as an array of animals.|The price=Each time you write into an array, a check runs: is this really a dog?|The crash=If it’s a cat, the program stops, although the compiler had no objections.|Today=Lists in Java don’t allow it anymore. The arrays had to stay as they were.',
          (i) =>
            code(
              'Dog[] dogs = { rex, bo };\nAnimal[] animals = dogs;\nanimals[0] = new Cat();\n// ArrayStoreException',
              [[], [1], [2], [3], [1]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'In, out, or both',
        `You don’t have to memorize names. Ask one question: does the value come *out*, does it go *in*, or both? Languages like C# and Kotlin even use these two words. If it only comes out, the more special one fits. If it only goes in, the more general one does. If both, only the same.

And if you ever get a strange complaint about “a list of dogs is not a list of animals”: the compiler isn’t being difficult. It has seen the cat coming.`,
        cheat(
          'Who may stand in?',
          'It only comes out: The more special one|It only goes in: The more general one|Both: Only exactly the same|Not sure? Think of the cat in the dog list',
        ),
      ),
    ],
  ),
  1753: lesson(
    [
      page(
        'A billion-dollar mistake',
        `In 1965, Tony Hoare designed a language and needed a value for “there’s nothing here”. It was so easy to build in that it was hard to resist. Many years later, Hoare spoke of “my billion-dollar mistake”, because of all the errors and crashes it has caused since.

What was wrong with it? “Nothing” was allowed *everywhere*, and no type mentioned it. A text could be a text, or nothing. You had to remember to check, each time, and nobody reminded you.`,
        versus(
          'It says: a text; You believe it; It can be nothing; Crash at the first use',
          'It says: a text or nothing; You see it coming; You have to check; No crash',
        ),
      ),
      page(
        'What does the compiler know now?',
        `It follows your program and remembers what each check has shown. That’s called [[narrowing]]. Walk through it, and watch how much it knows.`,
        walk(
          'After line 1=boat is an int or nothing. Nobody has looked yet.|Inside the if=We only get here if there’s something. So it’s an int, and flash is fine.|Inside the else=Here, it’s nothing for sure.|After both=The two roads meet. It could have been either one, so we’re back to “int or nothing”.',
          (i) =>
            code(
              'let boat = radio()\nif boat != nothing {\n  flash(boat)\n} else {\n  flash(1)\n}\ndark(1)',
              [[0], [2], [4], [6]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'It’s only true until somebody changes it',
        `What you’ve found out about a value is true for that value. If somebody puts in a new one, you know nothing again. Even asking \`radio()\` a second time is risky. The first answer was 3, and the second one may be silence.

So the compiler is picky about it. It trusts a name that nobody has changed since the check. It doesn’t trust a call. When it complains and you’re sure you’ve checked, that’s often the reason. Put the value into a variable first, and check that.`,
        compare(
          'Asked twice=The check was about the first answer. The second one is a new surprise.',
          'Asked once=Both lines talk about the same value. Now the check counts.',
          code('if radio() != nothing {\n  flash(radio())\n}', [1]),
          code('let boat = radio()\nif boat != nothing {\n  flash(boat)\n}', [2]),
        ),
      ),
      page(
        'Four ways to deal with nothing',
        `The compiler only insists that you do *something*. What, is up to you. These four are the most common, with the signs that JavaScript and TypeScript use.`,
        choose(
          'skip it|take a default|leave early|insist',
          [
            'You can {}: do it only if there’s something, and otherwise nothing at all.',
            'You can {}: with ?? there’s always a value afterward.',
            'You can {}: get rid of the empty case in the first line, and forget about it.',
            'You can {}: “I know it’s there.” If you’re wrong, it crashes. It’s your word against the machine.',
          ],
          (i) =>
            code(
              [
                'boat?.signal()',
                'const far = boat?.distance ?? 1',
                'if (!boat) return\nsignal(boat)',
                'signal(boat!)',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'A small question mark',
        `Newer languages have learned from it. In Kotlin and Swift, a text is a text. If it may be missing, there’s a question mark behind the type, and the compiler won’t let you forget it. Rust doesn’t have a null at all: there’s a box that’s either empty or full, and you have to look inside.

TypeScript and C# added it later, with a switch, because old programs would have been covered in warnings. It’s one of the few ideas about types that hardly anybody wants to give back.`,
        table(
          'Language,Always there,Maybe nothing/Kotlin,String,String?/Swift,String,String?/Rust,String,Option of String/TypeScript,string,string ¦ null',
        ),
      ),
    ],
  ),
  1754: lesson(
    [
      page(
        'Good fences, friendly gates',
        `If you make a language, you decide which programs may exist. With loose rules, everything runs, and mistakes come out later, in front of customers. With strict ones, you catch more, and you also annoy people whose programs were fine.

The two don’t cancel out. A good rule rejects what’s nearly always a mistake, and lets through what people really need. Finding those is the art.`,
        balance('Mistakes that get in', 'Good programs locked out', 0),
      ),
      page(
        'Three kinds of “same”',
        `May you compare a number with a text? Over the years, languages have tried three answers, from very relaxed to very strict.`,
        choose(
          'helpful|strict|very strict',
          [
            'A {} language converts one of them first. `"3" == 3` is true, and sometimes that’s what you wanted. In JavaScript, `"" == 0` is true as well.',
            'A {} language says: different kinds are never equal. It lets you ask, and the answer is always no.',
            'A {} language doesn’t let you ask. If the answer is always no, the question must be a slip.',
          ],
          (i) =>
            code(
              [
                '"3" == 3        true, in JavaScript',
                '"3" == 3        False, in Python',
                '"3" == 3        an error, in Minnow and Rust',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'It can’t be perfect',
        `Couldn’t somebody make rules that catch *every* mistake and let *every* good program in? No, and that’s been proven. To know whether a bad line is ever reached, you’d have to know what the program does. And there’s no program that can find that out for all others.

So every type checker errs somewhere. Most err on the safe side. TypeScript doesn’t always, and that’s on purpose: its makers preferred to let some strange JavaScript through, so that people would use it at all.`,
        table(
          'Checker,Good program,Bad program/Too loose,gets in,gets in!!/Too strict,is locked out!!,is locked out/Perfect (but impossible),gets in,is locked out',
        ),
      ),
      page(
        'Who has to type more?',
        `Rules have a second price: what people have to write. Compare the same two lines, once with every type written down and once without.`,
        flip(
          'Say everything=Every name gets its type. It’s good to read, and a bit like filling in a form.',
          'Say what’s not obvious=The compiler finds the rest. The inputs of a function are written down, since other people read those.',
          code('final List<Integer> gaps = new ArrayList<Integer>();\nfinal int count = gaps.size();'),
          code('let gaps = [1, 2, 1]\nlet count = size(gaps)'),
        ),
      ),
    ],
    [
      page(
        'The front half is done',
        `Take a breath, because that was a milestone. A text came in, and we’ve turned it into words, a tree, names with arrows and types that fit. If something was wrong, somebody has been told, in kind words and with a line number.

From here on, the compiler doesn’t have to ask any more questions. It *knows* that the program makes sense. Now it can start to think about how to run it, and about how to do that with less work. For this, the tree isn’t the best form. We’ll need another one.`,
        cheat(
          'Do these fit?',
          'Static or dynamic: Checked before, or on the way|Types: Climb up from the leaves|Inference: Clues from how things are used|Letters: Can be anything|Generic: Copies, or boxes|Dog and animal: Out, in, or both?|Nothing: Say it in the type',
        ),
      ),
    ],
  ),
} as Record<number, Told>
