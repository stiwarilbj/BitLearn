// Words that a lesson uses with a special meaning. Tapping one shows its definition.
export const terms: Record<string, string> = {
  'instruction set':
    'The fixed list of commands that a processor understands. It’s decided when the chip is designed, and every program has to end up in it.',
  compiler:
    'A program that translates a whole program from one language into another, usually from something people write into something a machine can run.',
  'source code': 'The program as somebody wrote it, before any translation.',
  interpreter:
    'A program that reads another program and does what it says right away, instead of translating it first.',
  'front end':
    'The part of a compiler that understands the language: it cuts words, builds the tree and checks the names and types.',
  'middle end':
    'The part of a compiler that improves the draft. It knows neither the language nor the machine.',
  'back end': 'The part of a compiler that turns the draft into words for one particular machine.',
  'as-if rule':
    'A compiler may change anything about a program, as long as it behaves as if every line had been followed exactly.',
  'intermediate representation':
    'The draft between the source code and the machine code, in small, simple steps. Short: IR. All improvements work on it.',
  bootstrapping: 'Building a compiler with an earlier, simpler version of itself, and then with itself.',
  lexer:
    'The first desk of a compiler. It cuts a row of characters into words and says what kind each of them is. Also called a scanner or tokenizer.',
  token:
    'A piece of source code with a label, such as “name” or “number”, and with its place in the text.',
  'regular expression':
    'A short way to describe a set of texts, such as \\d+ for “one or more digits”. Often shortened to regex.',
  'state machine':
    'A fixed number of places with arrows between them. Each input moves it along one arrow, and its place is all it remembers.',
  nondeterministic:
    'Allowed to have several next steps for the same input. The answer is yes if any of the roads ends well.',
  'subset construction':
    'A recipe that turns a map with several places at once into one with a single place at a time. Every crowd of places becomes one new place.',
  'maximal munch':
    'The rule that a lexer always cuts as late as possible, so that iffy is one name and not an if with something behind it.',
  'offside rule':
    'The idea that a block ends where a line starts further to the left. Python, Haskell and others work that way.',
  grammar:
    'A list of rules that says which rows of words are sentences of a language. Each rule says what a part may be made of.',
  'context-free':
    'A kind of grammar in which every rule replaces a single name, no matter what stands to its left or right. Programming languages mostly use this kind.',
  derivation:
    'The way from the first name of a grammar to a finished sentence, one replacement at a time.',
  'parse tree': 'A tree that shows how a sentence is made of its parts, with every rule that was used.',
  ambiguous: 'Said of a grammar that allows two different trees for the same sentence.',
  precedence: 'How strongly a sign holds on to its neighbors. In 2 + 3 * 4, the times is stronger.',
  associativity:
    'Which of several equal signs goes first. 10 - 4 - 3 is grouped from the left, powers from the right.',
  'dangling else':
    'An else that could belong to two different ifs. Most languages give it to the nearest one.',
  'recursive descent':
    'A way of parsing with one function for every rule. The functions call each other just as the rules mention each other.',
  lookahead:
    'The next word, or the next few, which a parser looks at without taking them. It decides from them what to do.',
  'first set':
    'All words that a part of the language can begin with. A parser needs it to choose a rule by looking at one word.',
  'follow set': 'All words that can come right after a part. It’s needed when a part may be empty.',
  ll: 'Said of a parser that reads from the left and always expands the leftmost open name, going from the top down.',
  'left recursion':
    'A rule that begins with itself, such as sum → sum + part. A function for it would call itself before reading a word.',
  'binding power':
    'A number for how hard a sign pulls at what’s next to it. Pratt parsers use one for each side.',
  peg: 'A kind of grammar in which the ways of a rule are tried in order, and the first one that fits wins.',
  packrat:
    'Parsing with a note for every rule at every place, so that nothing is ever worked out twice.',
  'bottom-up':
    'A way of parsing that starts with the words and puts them together into larger and larger parts.',
  shift: 'To take the next word and lay it on the pile.',
  reduce: 'To replace what’s on top of the pile with the name of the rule it matches.',
  item: 'A rule with a dot in it. What’s left of the dot has been read, and what’s right of it is still to come.',
  lr: 'Said of a parser that reads from the left and works from the bottom up, with a map of all situations it can be in.',
  lalr: 'A slimmed-down kind of LR parser that keeps the map small. Yacc and Bison make this kind.',
  conflict: 'A cell in a parser’s table with more than one entry, so the parser can’t know what to do.',
  'panic mode':
    'A way of going on after a mistake: skip words until a safe place, such as the next line.',
  'incremental parsing':
    'Changing an existing tree after an edit, in place of building it from scratch.',
  ast: 'Short for abstract syntax tree: a tree with only the things that matter for the meaning. Brackets and commas are gone.',
  scope: 'The part of a program in which a name can be used.',
  shadowing: 'When an inner name hides an outer one that’s called the same.',
  'symbol table':
    'The compiler’s notebook about names: what each one is, its type, and where it was made.',
  'forward declaration': 'A line that only announces a function, so that others can already call it.',
  closure: 'A function together with the variables from outside that it still needs.',
  'edit distance':
    'How many letters have to be added, removed or changed to get from one word to another.',
  'language server':
    'A program that knows a language and answers an editor’s questions about your code.',
  'static typing': 'Types are checked before the program runs.',
  'dynamic typing': 'Every value carries its type along, and it’s checked at the moment of use.',
  'type inference': 'The compiler works out the types by itself, from how things are used.',
  unification: 'Finding out what the unknown parts must be so that two types become equal.',
  generic: 'Written once, for any type. The type is filled in where it’s used.',
  subtype:
    'A type whose values can be used wherever another type is asked for. A dog can stand in for an animal.',
  variance:
    'How a container behaves when its contents are related. Things that only give follow their contents, and things that only take turn it around.',
  narrowing:
    'After a check, the compiler knows more about a value than before, for example that it isn’t nothing.',
  'three-address code':
    'A draft in which every line has at most one sign, and so at most three names: two that go in and one that comes out.',
  'basic block':
    'A piece of code that’s always run from its first line to its last. One way in, one way out.',
  'control flow graph':
    'The map of a program. Its blocks are the places, and an arrow leads to every block that can come next.',
  dominates: 'Block A dominates block B if every way to B leads through A.',
  'static single assignment':
    'A form of the draft in which every name gets its value in exactly one line. Short: SSA.',
  'phi function':
    'A line at a place where roads meet. It takes the version of a value that belongs to the road you came on. Written as φ.',
  'dominance frontier':
    'The blocks where the power of a block ends, because other roads come in. That’s where a φ is needed.',
  liveness:
    'Whether the value of a name will still be read later. A value that nobody will read anymore is dead.',
  'fixed point':
    'A state that stays the same if you go through the rules once more. An analysis is finished when it gets there.',
  'abstract interpretation':
    'Running a program with rough values, such as plus, minus and zero, that stand for all possible numbers at once.',
  soundness:
    'An analysis is sound if it never misses anything. It may be too careful, but what it promises is true.',
  aliasing:
    'Two names that lead to the same place in memory. If one of them writes there, the other one sees it.',
  'static analyzer': 'A program that looks for mistakes in other programs without running them.',
  'constant folding':
    'Calculating during translation what depends only on known numbers, so that the finished program doesn’t have to.',
  'dead code':
    'Lines whose results nobody reads, or that can never be reached. Without them, the program does the same.',
  'common subexpression elimination':
    'Finding a calculation that has been done already, and using its result again.',
  'loop-invariant code motion':
    'Moving a line out of a loop if it gives the same result in every round.',
  'strength reduction':
    'Replacing an expensive calculation with a cheaper one that has the same result, such as times 8 with a shift.',
  inlining: 'Putting the steps of a function right where it’s called, so that there’s no call anymore.',
  'phase ordering problem':
    'The question in which order the improvements of a compiler should run, since each one changes what the next one finds.',
  'cache line':
    'The piece that memory hands over at once, usually 64 bytes. If you need one number of it, its neighbors come along.',
  'loop interchange':
    'Swapping an inner and an outer loop, for example so that a table is read along the memory and not across it.',
  'loop tiling':
    'Cutting the work of nested loops into small tiles, so that everything needed for one of them fits into fast memory.',
  'loop unrolling':
    'Writing several rounds of a loop into one, so that it has to ask less often whether it’s done.',
  simd: 'One instruction that does the same thing to several numbers at once. Each number has a lane of its own.',
  dependence:
    'A step needs something from an earlier one, or would get in its way. So their order has to stay.',
  'instruction selection':
    'Choosing which of the machine’s words do the work of a draft. Often, one word can cover several steps.',
  'register allocation':
    'Deciding which values are in registers at which moment, and which ones have to wait in memory.',
  'live range':
    'The part of a program where a value is still needed: from the line that makes it to the last one that reads it.',
  'interference graph':
    'A drawing with a dot for each value and a line between two of them if they’re needed at the same time.',
  spilling: 'Keeping a value in memory because there’s no register for it. Each use then costs a trip.',
  'linear scan':
    'Handing out registers in one walk through the program, from top to bottom. It’s quick, and nearly as good as coloring.',
  'instruction scheduling':
    'Sorting instructions so that the machine has something to do while an answer is on its way.',
  'stack frame':
    'The piece of the stack that belongs to one call: the way back, saved registers, and values without a register.',
  'calling convention':
    'The agreement between functions about where values and answers go, and who saves which registers.',
  'tail call':
    'A call that’s the very last thing in a function. It can be turned into a jump, so the stack doesn’t grow.',
  'peephole optimization':
    'Looking at two or three instructions at a time and replacing known patterns with shorter ones.',
  'object file':
    'Machine code of a single source file. Calls to other files are still holes, with a list of the names that belong there.',
  linker:
    'The program that puts object files together, gives each function an address and fills in all the holes.',
  'dynamic linking':
    'Filling in the addresses of a library only when the program starts, so that many programs can share one copy.',
  bytecode:
    'Instructions for a machine that only exists as a program. The same code runs wherever that program runs.',
  'virtual machine':
    'A program that imitates a machine: it fetches one word after the other and does what it says.',
  'garbage collector':
    'The part of a language that finds values nobody can reach anymore, and gives their memory back.',
  'mark and sweep':
    'Following everything that can be reached and marking it, and then throwing away whatever has no mark.',
  'generational collection':
    'Keeping new objects apart from old ones and mostly cleaning among the new ones, since most of them are useless soon.',
  fragmentation:
    'Free memory that’s split into many small holes, so that nothing large fits in anymore.',
  'reference counting':
    'Each object counts how many others hold on to it. At zero, it’s thrown away right away.',
  'weak reference': 'It points at an object without being counted, so it doesn’t keep it alive.',
  ownership:
    'Each value has exactly one owner. When the owner is done, the value goes, and the compiler checks that nobody uses it later.',
  'dynamic dispatch':
    'Finding out while the program is running which function a call means, depending on the object.',
  vtable:
    'A table for each class with the addresses of its functions. A call only needs to know the place in it.',
  'inline cache':
    'A note at a line of code: which kind of object came by last time, and which function it needed.',
  'just-in-time compilation':
    'Compiling parts of a program while it’s running, usually the ones that turn out to be busy.',
  speculation:
    'Fast code for the case that nearly always happens, with a check in front of it and a way back.',
  deoptimization:
    'Going from fast code back to the slow version in the middle of a function, because an assumption was wrong.',
  fuzzing: 'Feeding a program with random input for hours and watching whether anything goes wrong.',
  'differential testing':
    'Doing the same thing in two ways and comparing the results. If they differ, at least one is wrong.',
  'delta debugging':
    'Taking pieces out of a failing input again and again, as long as it still fails, until nothing useless is left.',
  fingerprint:
    'A short number calculated from the content of a file. If the content changes, the number does, too.',
  'critical path':
    'The longest chain of steps that have to wait for each other. No number of helpers makes a project shorter than that.',
  'reproducible builds':
    'The same text always turns into exactly the same bytes, no matter who builds it, when or where.',
  webassembly:
    'Machine code for a made-up machine that every browser understands. It’s checked and compiled before it runs.',
}
