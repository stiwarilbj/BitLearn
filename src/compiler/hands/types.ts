import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, minnow, python } from '../../run/model.ts'

export default {
  1747: [
    hands(
      'Send it to sea',
      'There’s a mistake in line 2, and it only matters when there’s a lot of fog. One language checks before the first night. The two others notice on the way, if at all.',
      sim(
        'whenknown',
        {},
        'Sail until the mistake wakes up. Then change the program so that it’s *stopped* by the check, although all ten nights go well.',
        'crash=1 careful=1',
      ),
    ),
    hands(
      'A mistake that sleeps',
      'Python looks at a value’s type at the moment it’s used. The first three days are fine. On day four, a line runs that has never run before.',
      python(
        `def report(fog):
    if fog > 5:
        return "Thick fog: " + fog      # try str(fog)
    return "All clear"

for fog in [2, 4, 1, 7]:
    print(report(fog))`,
        'Turn the number into a text: `str(fog)`.',
        'return "Thick fog: " + fog      # try str(fog) ~> return "Thick fog: " + str(fog)',
        'Thick fog: 7',
      ),
      'Without a check in advance, you find such things only by trying every road. That’s one reason why Python projects have so many tests.',
    ),
  ],
  1748: [
    hands(
      'Build something true',
      'Four names are there already. Write a value with them, and step through its tree. Each part can only get its type when its children have one.',
      sim(
        'climbtypes',
        {},
        'Write a value that’s a *bool* in the end and uses all *four* names.',
        'bool=1 names>=4',
      ),
    ),
    hands(
      'A type checker in seven lines',
      'The rules are a little table: which sign takes what, and what comes out. The function asks both children for their type and looks it up. If there’s no such line, it’s a mistake.',
      js(
        `const rules = {
  'int + int': 'int',
  'int > int': 'bool',
  'bool && bool': 'bool',       // try adding 'text + text': 'text',
}
const typeOf = (part) => {
  if (!Array.isArray(part)) return typeNames[typeof part]
  const [left, sign, right] = part
  const line = typeOf(left) + ' ' + sign + ' ' + typeOf(right)
  return rules[line] ?? 'a mistake: ' + line
}
console.log(typeOf([[3, '+', 4], '>', 5]))
console.log(typeOf([[3, '>', 4], '&&', true]))
console.log(typeOf(['Fog ', '+', 'ahead']))`,
        "The language can’t join texts yet. Add the line `'text + text': 'text',` to the rules.",
        "'bool && bool': 'bool',       // try adding 'text + text': 'text', ~> 'bool && bool': 'bool', 'text + text': 'text',",
        '/\\ntext/',
        `const typeNames = { number: 'int', boolean: 'bool', string: 'text' }
`,
      ),
    ),
  ],
  1749: [
    hands(
      'Collect the clues',
      'Nobody has written down a type in this function. Step through the clues, and watch the question marks disappear. Then change it, and see how the clues change.',
      sim(
        'guesstypes',
        {},
        'Write a function with *two* inputs. The clues should show that the first is a *text*, the second a *bool*, and that it gives back a *bool*.',
        'match=1',
      ),
    ),
    hands(
      'Clues that lead to clues',
      'Some clues say it straight: `a` is a bool. Others only say that two things are alike. Such a clue helps once one of the two is known, so the program goes through the list more than once.',
      python(
        `clues = [
    ("result", "total"),      # result = total
    ("total", "fog"),         # total = fog
    ("fog", "int"),           # fog + 1
    ("windy", "bool"),        # if windy
]
types = {"int": "int", "bool": "bool"}

for turn in range(1):         # try range(3)
    for one, two in clues:
        if two in types:
            types[one] = types[two]

for name in ["fog", "total", "result", "windy"]:
    print(name, "is", types.get(name, "still unknown"))`,
        'One round isn’t enough for `total` and `result`. Give it three.',
        'for turn in range(1):         # try range(3) ~> for turn in range(3):',
        'result is int',
      ),
      '“Repeat it until nothing changes” is a recipe that’ll come back several times in this course. It’s one of the most useful tricks in a compiler.',
    ),
  ],
  1750: [
    hands(
      'Solve it like a puzzle',
      'Every letter is a type we don’t know yet, and each call gives an equation. Tap one, and the answer is filled in everywhere. Change the function to get another puzzle.',
      sim(
        'solveunknown',
        {},
        'Solve all equations for the function that’s there. Then find a function whose equation *never ends*.',
        'solved=1 endless=1',
      ),
    ),
    hands(
      'The heart of it',
      'This little function makes two types equal. Capital letters are unknowns. An arrow is a list with two parts: what goes in, and what comes out.',
      js(
        `const known = {}
const seen = (type) => (type in known ? seen(known[type]) : type)

function same(one, two) {
  one = seen(one); two = seen(two)
  if (one === two) return
  if (isUnknown(one)) known[one] = two
  else if (isUnknown(two)) known[two] = one
  else if (isArrow(one) && isArrow(two)) {
    same(one[0], two[0])
    same(one[1], two[1])
  } else console.log('Never the same:', one, 'and', two)
}
same(['A', 'B'], ['int', 'A'])      // try ['int', 'bool'] on the right
console.log('A is', seen('A'), 'and B is', seen('B'))`,
        "Put `['int', 'bool']` on the right side. What’s B now?",
        "same(['A', 'B'], ['int', 'A'])      // try ['int', 'bool'] on the right ~> same(['A', 'B'], ['int', 'bool'])",
        'B is bool',
        `const isUnknown = (type) => typeof type === 'string' && /^[A-Z]$/.test(type)
const isArrow = Array.isArray
`,
      ),
    ),
  ],
  1751: [
    hands(
      'Copies or boxes?',
      'A program has many functions that work for lists of anything, such as “give me the first one”. Choose which types it really uses, and compare three ways to build them.',
      sim(
        'onebox',
        {},
        'Find a program where copies need *five times* the space, and one where boxes take at least *ten times* as long.',
        'big=1 slow=1',
      ),
    ),
    hands(
      'What the machine needs to know',
      'C has no lists of “anything”. But you can write one `swap` for all types, if you tell it how many bytes each value has. It’s your word against nobody’s: the compiler can’t check it.',
      c(
        `#include <stdio.h>

void swap(void *left, void *right, int size) {
  char *a = left, *b = right;
  for (int i = 0; i < size; i++) {
    char keep = a[i];
    a[i] = b[i];
    b[i] = keep;
  }
}
int main() {
  double low = 1.5, high = 2.5;
  swap(&low, &high, 4);          // try 8
  printf("low %.1f, high %.1f\\n", low, high);
  return 0;
}`,
        'A `double` has 8 bytes, and only half of it was swapped. Give it the right size.',
        'swap(&low, &high, 4);          // try 8 ~> swap(&low, &high, 8);',
        'low 2.5, high 1.5',
      ),
      'In a language with generics, the compiler fills in that number. That’s all it needs to know to make a perfect copy for each type.',
    ),
  ],
  1752: [
    hands(
      'Who fits where?',
      'A puppy is a dog, and a dog is an animal. So can you hand over a list of dogs where somebody wants a list of animals? Tap a cell, and you’ll hear what could go wrong.',
      sim(
        'whofits',
        {},
        'Find a case where a job for *any animal* is good enough, although somebody asked for less. Then allow what Java allows, and find a cell that blows up.',
        'reversed=1 crash=1',
      ),
    ),
    hands(
      'A cat among the dogs',
      'Both names stand for the same list. Somebody adds a cat to “the animals”, which sounds perfectly fine. Then the dogs are asked to bark.',
      python(
        `dogs = [Dog("Rex"), Dog("Bo")]

animals = dogs                  # try list(dogs)
animals.append(Cat("Mia"))

for dog in dogs:
    print(dog.name, "says", dog.bark())
print(len(animals), "animals")`,
        'Make the animals a list of their own: `list(dogs)` is a copy.',
        'animals = dogs                  # try list(dogs) ~> animals = list(dogs)',
        '3 animals',
        `class Animal:
    def __init__(self, name):
        self.name = name
class Dog(Animal):
    def bark(self):
        return "Woof!"
class Cat(Animal):
    def purr(self):
        return "Purr."
`,
      ),
    ),
  ],
  1753: [
    hands(
      'A silent radio',
      'Boats report their distance by radio, but on some nights, nobody answers. Then `radio()` gives you `nothing`. The compiler knows that, and it wants to see that you do, too.',
      sim(
        'maybenothing',
        {},
        'Change the program until the compiler has no complaint and the lamp shines on all *eight* nights.',
        'clean=1 lit>=8',
      ),
    ),
    hands(
      'The most common crash of the web',
      '`find` gives you the boat, or nothing at all if there’s none. JavaScript doesn’t warn you. It just stops at the dot, because nothing has no length.',
      js(
        `const boats = [{ name: 'Ada', length: 12 }, { name: 'Nord', length: 7 }]
const find = (name) => boats.find((boat) => boat.name === name)

for (const name of ['Ada', 'Nord', 'Lotte']) {
  const boat = find(name)
  const length = boat.length            // try boat?.length ?? 'unknown'
  console.log(name + ':', length)
}`,
        "Write `boat?.length ?? 'unknown'`: go on only if there’s a boat, and otherwise say something else.",
        "const length = boat.length            // try boat?.length ?? 'unknown' ~> const length = boat?.length ?? 'unknown'",
        'Lotte: unknown',
      ),
      'TypeScript looks at the same line and says that `boat` may be missing. It has followed the value from `find` to the dot, just like the simulator did.',
    ),
  ],
  1754: [
    hands(
      'Six rules, ten programs',
      'You decide what your language allows. Six of these programs contain a mistake. The other four are fine, and their authors would be annoyed if you sent them away.',
      sim(
        'typerules',
        {},
        'Catch all *six* mistakes, and let all *four* good programs in.',
        'caught>=6 kept>=4',
      ),
    ),
    hands(
      'Minnow is strict here',
      'In some languages, any text counts as true. Minnow wants a real yes or no behind `if` and next to `&&`. Run it, and see what it says about line 5.',
      minnow(
        `let fog = 3
let horn = "on"

// try horn == "on"
if fog > 2 && horn {
  flash(fog)
}
dark(1)`,
        'Make the question complete: `horn == "on"`.',
        'if fog > 2 && horn { ~> if fog > 2 && horn == "on" {',
        'light 3',
      ),
      'It’s three more words to type. In return, `horn = "off"` can’t quietly count as true someday.',
    ),
  ],
} as Record<number, [Page, Page]>
