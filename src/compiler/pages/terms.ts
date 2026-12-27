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
}
