import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, minnow, python } from '../../run/model.ts'

export default {
  1755: [
    hands(
      'One sign, one line',
      'Write a calculation and step through it. Each sign in the tree becomes a line of the draft, and each result gets a name of its own. On the right, you see which notes are still waiting to be used.',
      sim(
        'threenames',
        {},
        'Find a calculation that needs at least *three notes* at the same time.',
        'wide>=3',
      ),
    ),
    hands(
      'Flatten it yourself',
      'The function looks at a part of the tree. It flattens the left child, then the right one, and then writes its own line. What it gives back is the name under which the result can be found.',
      python(
        `count = 0

def flatten(part):
    global count
    if type(part) is not tuple:
        return part                    # a leaf stays as it is
    sign, left, right = part
    left, right = flatten(left), flatten(right)
    count += 1
    print(f"t{count} = {left} {sign} {right}")
    return f"t{count}"

# try ("*", "fog", ("-", 2, "gap"))
flatten(("-", ("*", "fog", 2), "gap"))`,
        'Move the brackets: `("*", "fog", ("-", 2, "gap"))`. Which line comes first now?',
        'flatten(("-", ("*", "fog", 2), "gap")) ~> flatten(("*", "fog", ("-", 2, "gap")))',
        't2 = fog * t1',
      ),
    ),
  ],
  1756: [
    hands(
      'Follow the arrows',
      'This program has a loop, but the machine doesn’t know loops. In the lower box, the brackets are gone, and jumps have taken their place. Step through it and follow the arrows.',
      sim(
        'onlyjumps',
        {},
        'Write a program that flashes exactly *three* times and still makes at least *seven* jumps.',
        'flashes=3 jumps>=7',
      ),
    ),
    hands(
      'A loop without a loop',
      'C still has the jump: it’s called `goto`. Together with `if`, it can do everything that `while`, `break` and `continue` can. The labels are the places where you can land.',
      c(
        `#include <stdio.h>

int main() {
  int left = 4;
again:
  if (left == 0) goto done;
  if (left == 9) goto next;      // try 2
  printf("light %d\\n", left);
next:
  left = left - 1;
  goto again;
done:
  printf("dark\\n");
  return 0;
}`,
        'The second `if` jumps over the light. Make it skip the 2.',
        'if (left == 9) goto next;      // try 2 ~> if (left == 2) goto next;',
        '/light 3\\nlight 1/',
      ),
      'You’ve just built a `continue`. In real C code, people avoid `goto`, because such arrows are hard to follow. The compiler doesn’t mind them at all.',
    ),
  ],
  1757: [
    hands(
      'Cut it into blocks',
      'Here’s flat code with its jumps. Cut it so that nobody can jump into the middle of a piece, and nobody can leave from the middle. Below, the map of the program grows with every cut.',
      sim(
        'cutblocks',
        {},
        'Cut at least *two* of the programs exactly right, without a cut too many.',
        'right>=2',
      ),
    ),
    hands(
      'Where does a block start?',
      'Two simple rules are enough. A new block starts where a jump lands, and behind every jump. The program collects those places and then draws the lines.',
      python(
        `code = ["left = 3", "unless left > 0 jump 5", "flash(left)",
        "left = left - 1", "jump 1", "dark(1)"]     # try jump 3

starts = {0}
for number, line in enumerate(code):
    if "jump" in line:
        starts.add(int(line.split()[-1]))    # here it lands
        starts.add(number + 1)               # here it goes on

for number, line in enumerate(code):
    if number in starts:
        print("--- a new block")
    print(number, line)`,
        'Let the last jump land on line 3 instead of 1. What happens to the blocks?',
        '"left = left - 1", "jump 1", "dark(1)"]     # try jump 3 ~> "left = left - 1", "jump 3", "dark(1)"]',
        '/new block\\n3 left/',
      ),
      'Line 3 is still the same, and yet a new block starts there now. Whether two lines belong together depends on who jumps there.',
    ),
  ],
  1758: [
    hands(
      'Lock one door',
      'Tap a block to close it. Everything that nobody can reach anymore turns gray. In the tree on the other side, those are exactly the ones below it.',
      sim(
        'nowayaround',
        {},
        'Find a block other than B0 that cuts off at least *four* others. Then open the secret passage, and find one that has *lost* some of its power.',
        'cut>=4 weaker=1',
      ),
    ),
    hands(
      'Is there another way up?',
      'This is a map of Nel’s lighthouse. For each place, the program locks it and tries to get from the gate to the lamp. If that fails, everybody has to pass that place.',
      python(
        `# try "gate": ["yard", "stairs"]
roads = {"gate": ["yard"], "yard": ["stairs", "kitchen"],
         "kitchen": ["stairs"], "stairs": ["lamp"], "lamp": []}

def reach(place, closed, seen):
    if place != closed and place not in seen:
        seen.add(place)
        for there in roads[place]:
            reach(there, closed, seen)
    return seen

for closed in ["yard", "kitchen", "stairs"]:
    way = "lamp" in reach("gate", closed, set())
    print("Without the", closed + ":", "a way" if way else "no way")`,
        'Put a ladder from the gate straight to the stairs. Does everybody still pass the yard?',
        'roads = {"gate": ["yard"], ~> roads = {"gate": ["yard", "stairs"],',
        'Without the yard: a way',
      ),
    ),
  ],
  1759: [
    hands(
      'Which fog do you mean?',
      'On the left, everything is called fog. On the right, each value has a name of its own. Tap a line on the right: green is where the value is made, yellow is where it’s used.',
      sim(
        'newnames',
        {},
        'Write a program *without* roads that meet in which one name gets at least *five* versions. Then write one that needs a φ.',
        'straight>=5 meet=1',
      ),
    ),
    hands(
      'Read first, then count',
      'The program gives every new value the next number. But look at its second line: fog2 is made from fog2, which doesn’t exist yet. The right side belongs to the *old* fog.',
      js(
        `const lines = ['fog = 2', 'fog = fog + 1', 'light = fog * fog']
const version = {}
const newest = (name) => name + version[name]

for (const line of lines) {
  const [name, value] = line.split(' = ')
  // try swapping the next two lines
  version[name] = (version[name] ?? 0) + 1
  const right = value.replace(/[a-z]+/g, newest)
  console.log(name + version[name] + ' = ' + right)
}`,
        'Swap the two lines, so that the right side is read *before* the number goes up.',
        `const right = value.replace(/[a-z]+/g, newest) ~> version[name] = (version[name] ?? 0) + 1;
version[name] = (version[name] ?? 0) + 1 ~> const right = value.replace(/[a-z]+/g, newest)`,
        'fog2 = fog1 + 1',
      ),
    ),
  ],
  1760: [
    hands(
      'Where do they meet?',
      'B0 writes the first fog. Write another one somewhere, and step. Where a new and an old version can both arrive, a φ is needed. It makes a new version itself, and that one travels on.',
      sim(
        'wheremeet',
        {},
        'Find a *single* place that leads to two φ, one because of the other. And find one that needs none.',
        'chain=1 quiet=1',
      ),
    ),
    hands(
      'One leads to the next',
      '`edge` says for each block where its power ends, so where its values can meet others. The program puts a φ there. But it forgets that a φ is a new value, too.',
      python(
        `edge = {"B1": ["B1"], "B2": ["B1"], "B3": ["B5"],
        "B4": ["B5"], "B5": ["B1"]}

todo = ["B3"]              # fog gets a new value in B3
meetings = []
while todo:
    block = todo.pop()
    for place in edge.get(block, []):
        if place not in meetings:
            meetings.append(place)
            # try todo.append(place)

print("fog needs a φ in", " and ".join(meetings))`,
        'Put the new place on the list as well: `todo.append(place)`.',
        '# try todo.append(place) ~> todo.append(place)',
        'B5 and B1',
      ),
    ),
  ],
  1761: [
    hands(
      'Two machines, one calculation',
      'On the left, every command takes its values from the top of a pile. On the right, results go into cups with names. Both do the same work, step by step.',
      sim(
        'pileorcups',
        {},
        'With fog in it, write a value that makes the pile at least *four* high. Then rewrite it: *same result*, but the pile never gets higher than two.',
        'tall=1 flat=1',
      ),
    ),
    hands(
      'A whole machine in one loop',
      'If it says push, a number goes on top. Any other word takes the two on top and puts its result back. That’s all it takes to run a program for a pile.',
      js(
        `// try push 3, push 2, push 4, mul, add
const program = ['push 3', 'push 2', 'add', 'push 4', 'mul']
const pile = []

for (const command of program) {
  const [word, number] = command.split(' ')
  if (word === 'push') pile.push(Number(number))
  else {
    const right = pile.pop(), left = pile.pop()
    pile.push(word === 'add' ? left + right : left * right)
  }
  console.log(command.padEnd(7), '|', pile.join(' '))
}`,
        'Now it’s (3 + 2) × 4. Reorder the commands so that it calculates 3 + 2 × 4.',
        "const program = ['push 3', 'push 2', 'add', 'push 4', 'mul'] ~> const program = ['push 3', 'push 2', 'push 4', 'mul', 'add']",
        '/add +\\| 11/',
      ),
      'There are no brackets in the program, and it doesn’t need any. The order of the commands says it all.',
    ),
  ],
  1762: [
    hands(
      'Map first, program second',
      'Normally, a program comes in and a map comes out. Now it’s your turn to go backwards: here’s the map, and you write a program that fits. What’s inside of the blocks is up to you.',
      sim('drawmap', {}, 'Draw at least *three* of the four maps.', 'maps>=3'),
    ),
    hands(
      'One word, one more road',
      'Below the lamp, you see the blocks of the program and where they lead. At the moment, all roads go forward. Change a single word, and one of them leads back.',
      minnow(
        `let fog = 3

// try while
if fog > 0 {
  flash(fog)
  fog = fog - 1
}
dark(1)`,
        'Replace `if` with `while`, and look at where B2 goes.',
        'if fog > 0 { ~> while fog > 0 {',
        'light 2',
        '@see blocks',
      ),
      'The word `while` isn’t in the map anymore. It has become a road that leads back up, and a loop is nothing else.',
    ),
  ],
} as Record<number, [Page, Page]>
