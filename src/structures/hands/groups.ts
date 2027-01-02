import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, shapes } from '../../run/model.ts'

const forest = `class Node:
    def __init__(self, item):
        self.item = item
        self.kids = []

def show_groups(boss, note=""):
    nodes = {thing: Node(str(thing)) for thing in boss}
    for thing in boss:
        if boss[thing] != thing:
            nodes[boss[thing]].kids.append(nodes[thing])
    show(*[nodes[thing] for thing in boss if boss[thing] == thing], note=note)
`

export default {
  2958: [
    hands(
      'What was in the same suitcase?',
      'Tap two things that belong together. Yellow is the one you’ve taken, and the green ones speak for their groups.',
      sim('dsSame', {}, 'Make exactly *two* groups with *four* things each.', 'groups<=2 most<=4'),
      'You only gave hints about single things, and every hint moved just one arrow. The groups followed by themselves.',
    ),
    hands(
      'The key gets lost',
      'Three hints, and then a question. But this program moves the *thing* and not the one who speaks for it.',
      shapes(
        `boss = {"hat": "hat", "key": "key", "ring": "ring",
        "lamp": "lamp", "drum": "drum"}

def top(thing):
    while boss[thing] != thing:
        thing = boss[thing]
    return thing

def same(a, b):
    boss[a] = b                  # change to: boss[top(a)] = top(b)
    show_groups(boss, a + " and " + b)

same("hat", "key")
same("hat", "ring")
same("drum", "lamp")

print("key and ring:", top("key") == top("ring"))`,
        'Let the two speakers point at each other, and not the two things.',
        'boss[a] = b                  # change to: boss[top(a)] = top(b) ~> boss[top(a)] = top(b)',
        'key and ring: True',
        forest,
      ),
      'If the hat goes alone, it forgets the key. If its speaker goes, the whole group comes along.',
    ),
  ],
  2959: [
    hands(
      'Build the tallest tree you can',
      'Here, the smaller group always moves. Try to make the way up as long as possible. Then turn the rule off, and try again.',
      sim('dsSmaller', {}, 'With the rule *on*, make a way of *three* steps.', 'deepest>=3 smaller>=1'),
      'It only works if you always join two groups of the same size: 1 and 1, 2 and 2, 4 and 4. With eight things, three steps is the end.',
    ),
    hands(
      'Two hundred hints in a bad order',
      'Union-find in C. Each hint joins thing 0 with a new one, and at the end, thing 0 walks to the top.',
      c(
        `#include <stdio.h>
#define THINGS 200
int boss[THINGS], size[THINGS];

int top(int i) { while (boss[i] != i) i = boss[i]; return i; }

void join(int a, int b) {
    a = top(a);
    b = top(b);
    if (0) {                    /* change 0 to size[a] > size[b] */
        int other = a; a = b; b = other;
    }
    boss[a] = b;                /* a moves below b */
    size[b] += size[a];
}
int main(void) {
    int steps = 0;
    for (int i = 0; i < THINGS; i++) { boss[i] = i; size[i] = 1; }
    for (int i = 1; i < THINGS; i++) join(0, i);
    for (int i = 0; boss[i] != i; i = boss[i]) steps++;
    printf("steps to the top: %d\\n", steps);
}`,
        'If the first group is the larger one, swap the two.',
        'if (0) {                    /* change 0 to size[a] > size[b] */ ~> if (size[a] > size[b]) {',
        '/steps to the top: 1$/',
      ),
      'The same hints in the same order, and one comparison more. From 199 steps to one.',
    ),
  ],
  2960: [
    hands(
      'Ask your way up',
      'All eight things are in one long chain. Tap one to ask which group it belongs to. Then turn on the shortcuts, and ask again.',
      sim('dsShortcut', {}, 'Ask *three* things with at most *nine* steps in all.', 'asked>=3 steps<=9'),
      'Whoever’s at the bottom pays once for everybody. After a single long walk, the chain is gone.',
    ),
    hands(
      'The second time is cheap',
      'A chain of a thousand things, and five questions. The program forgets every answer right after it has found it.',
      js(
        `// Each thing points at the one before it, and thing 0 is the top.
const boss = Array.from({ length: 1000 }, (_, i) => Math.max(0, i - 1))

function steps(thing) {
  const path = []
  while (boss[thing] !== thing) {
    path.push(thing)
    thing = boss[thing]
  }
  // change this line to: for (const one of path) boss[one] = thing
  return path.length
}

for (const thing of [999, 998, 500, 250, 999]) {
  console.log('thing ' + thing + ', steps: ' + steps(thing))
}`,
        'On the way back, let everybody on the path point straight at the top.',
        '// change this line to: for (const one of path) boss[one] = thing ~> for (const one of path) boss[one] = thing',
        '/thing 250, steps: 1$/',
      ),
      'The first question still takes 999 steps. After that, it’s one step for everybody, and nobody had to plan it.',
    ),
  ],
  2961: [
    hands(
      'Six clues, and one can’t be true',
      'Each clue says how far apart two things were on a long shelf. Read them one by one, and tap any two things in between.',
      sim('dsClues', {}, 'Read on until one clue *can’t be true*.', 'lie>=1'),
      'Groups move as a whole, and distances that nobody mentioned are known all the same. That’s how the wrong one was caught.',
    ),
    hands(
      'Take back the last hint',
      'The third hint was a mistake. The program has written down what each arrow was like before, but it doesn’t use its notes.',
      shapes(
        `boss = {i: i for i in range(6)}
notes = []

def top(i):
    while boss[i] != i:
        i = boss[i]
    return i

def join(a, b):
    a, b = top(a), top(b)
    notes.append((a, boss[a]))
    boss[a] = b

join(0, 1)
join(2, 3)
join(0, 2)
show_groups(boss, "after three hints")

thing, before = notes.pop()
# change this line to: boss[thing] = before
show_groups(boss, "after taking one back")
print("0 and 3 together:", top(0) == top(3))`,
        'Take the newest note, and let the arrow point where it pointed before.',
        '# change this line to: boss[thing] = before ~> boss[thing] = before',
        '0 and 3 together: False',
        forest,
      ),
      'One hint, one arrow, one note. It only works because nobody took any shortcuts in the meantime.',
    ),
  ],
  2962: [
    hands(
      'Sixteen drivers, two days',
      'Tap the switches: who was here on Monday, and who on Tuesday? Then choose a question, and watch the row at the bottom.',
      sim(
        'dsSwitches',
        {},
        'Let exactly *five* drivers be here *only* on Monday.',
        'only>=1 count>=5 count<=5',
      ),
      'The processor did this for all drivers at the same time. Nobody went through a list.',
    ),
    hands(
      'Which letter is there twice?',
      'Each letter of the alphabet has its own switch. If it’s already on, the letter was there before. But the program has a very short memory.',
      shapes(
        `for word in ["tram", "trumpet", "umbrella"]:
    seen = 0
    twice = ""

    for letter in word:
        finger = 1 << (ord(letter) - ord("a"))
        if seen & finger:
            twice += letter
        seen = finger               # change to: seen | finger

    show_bits(seen, 26, word)
    print(word, "has twice:", twice or "nothing")`,
        'Turn on the new switch, but leave the others on as well.',
        'seen = finger               # change to: seen | finger ~> seen = seen | finger',
        'trumpet has twice: t',
      ),
      'The whole memory of this program is a single number. No list, no set, and no search.',
    ),
  ],
  2963: [
    hands(
      'Turn off the last light',
      'Tap the lights at the top to make your own number. Then press Step: the last light goes off, again and again, until it’s dark.',
      sim(
        'dsLights',
        {},
        'Make a number above *1,000* that’s dark after just *one* round.',
        'value>=1000 ones<=1 done>=1 rounds>=1',
      ),
      'These numbers with only one light are 1, 2, 4, 8, and so on. It’s also the quickest test for whether a number is a power of two.',
    ),
    hands(
      'Thirty-two rounds for two lights',
      'In this number, only the first and the last switch are on. The program pushes everything to the right and looks at each one.',
      c(
        `#include <stdio.h>

int rounds = 0;

int count(unsigned int lights) {
    int on = 0;
    while (lights) {
        rounds++;
        /* change the next two lines to: on++; lights &= lights - 1; */
        if (lights & 1) on++;
        lights >>= 1;
    }
    return on;
}

int main(void) {
    printf("lights: %d\\n", count(0x80000001));
    printf("rounds: %d\\n", rounds);
    return 0;
}`,
        'Jump from light to light instead: count one, and turn off the last one.',
        'if (lights & 1) on++;\\n        lights >>= 1; ~> on++;\\n        lights &= lights - 1;',
        '/rounds: 2$/',
      ),
      'As many rounds as there are lights. In a row that’s mostly dark, that makes all the difference.',
    ),
  ],
  2964: [
    hands(
      'Which box is the smallest?',
      'This is one block of 65,536 numbers. Change how many of them are used, and whether they’re scattered or in long rows.',
      sim(
        'dsBoxes',
        {},
        'Find the point at which a list and the switches are *equally* large.',
        'row<=0 entries>=4096 entries<=4096',
      ),
      '4,096 numbers with two bytes each are 8,192 bytes, and so are 65,536 switches. That’s the whole reason for this odd border.',
    ),
    hands(
      'Let each block decide',
      'Three blocks that look completely different. At the moment, all of them get switches, whether that makes sense or not.',
      shapes(
        `blocks = {"three tickets": [5, 900, 31000],
          "every third one": range(0, 30000, 3),
          "a long row": range(1000, 21000)}

def box(numbers):
    a_list = 2 * len(numbers)
    switches = 8192
    from_to = 2 + 4 * count_rows(numbers)
    return switches     # change to: min(a_list, switches, from_to)

total = 0
for name in blocks:
    size = box(blocks[name])
    total += size
    print(name + ":", size, "bytes")

print("together:", total, "bytes")`,
        'Calculate all three sizes for each block, and take the smallest.',
        'return switches     # change to: min(a_list, switches, from_to) ~> return min(a_list, switches, from_to)',
        'together: 8204 bytes',
        `def count_rows(numbers):
    rows = 0
    last = -2
    for n in numbers:
        if n != last + 1:
            rows += 1
        last = n
    return rows`,
      ),
      'Each block got a different box. The long row of 20,000 tickets only needs six bytes now.',
    ),
  ],
  2965: [
    hands(
      'Let the water rise',
      'Move the water level. Each color is one island. Watch where a single square keeps two parts together.',
      sim('dsTide', {}, 'Find the water level with the most islands: *five*.', 'islands>=5'),
      'With a little water, everything’s one piece. With a lot, there’s hardly any land left. In between is where things fall apart.',
    ),
    hands(
      'Count while it’s falling',
      'The squares come out of the water, the highest ones first. Each is a new island, but the program doesn’t notice when two of them meet.',
      shapes(
        `islands = 0
dry = []

for height in [7, 6, 5, 4, 3, 2, 1]:
    for square in squares_with(height):
        dry.append(square)
        islands += 1
        for other in neighbors(square):
            if other in dry and top(other) != top(square):
                boss[top(other)] = top(square)
                islands -= 0            # change 0 to 1
    show_land(dry, "water below " + str(height))
    print("water below", height, "means", islands, "islands")`,
        'Two different islands that meet are one island less.',
        'islands -= 0            # change 0 to 1 ~> islands -= 1',
        'water below 3 means 2 islands',
        `heights = [[6, 4, 1, 2, 5], [5, 1, 1, 3, 6], [1, 1, 4, 2, 4], [7, 5, 3, 6, 5]]
places = [(r, c) for r in range(4) for c in range(5)]
boss = {p: p for p in places}

def top(p):
    while boss[p] != p:
        p = boss[p]
    return p

def squares_with(h):
    return [p for p in places if heights[p[0]][p[1]] == h]

def neighbors(p):
    r, c = p
    return [q for q in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)] if q in boss]

def show_land(dry, note):
    show_grid([[str(heights[r][c]) if (r, c) in dry else "~" for c in range(5)] for r in range(4)], note)`,
      ),
      'Seven water levels in a single pass, and the number of islands for each of them. Forward, you’d have to start over every time.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
