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
}
