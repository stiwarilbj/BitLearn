import { hands, sim, type Page } from '../../read/model.ts'
import { c, js, python, sql } from '../../run/model.ts'

export default {
  1718: [
    hands(
      'Grow a signal',
      'You start with a single word, `signal`. Choose what it’s replaced with. Three of the four ways contain the word again, so there’s always more to replace. Whatever ends up in brackets is shown twice.',
      sim(
        'selfrule',
        {},
        'Finish a signal with at least *20 beats*, and use no more than 8 rules for it.',
        'beats>=20 used<=8',
      ),
    ),
    hands(
      'A machine that writes sentences',
      'Turn the rules around, and they don’t check sentences, they make them up. `grow` looks up a word. If there’s a rule for it, it picks one way and grows all of its parts.',
      python(
        `rules = {
    "sentence": ["who does"],
    "who": ["Nel", "the ship", "the gull"],
    "does": ["sleeps", "sees who"],   # try adding "thinks that sentence"
}

def grow(word):
    if word not in rules:
        return word
    way = choice(rules[word])
    return " ".join(grow(part) for part in way.split())

for number in range(6):
    print(grow("sentence"))`,
        'Add a third way for `does`: `"thinks that sentence"`. It contains the word we started with.',
        '"sees who"],   # try adding "thinks that sentence" ~> "sees who", "thinks that sentence"],',
        'thinks that',
        `import random
random.seed(11)

def choice(ways):
    return ways[random.randint(0, len(ways) - 1)]
`,
      ),
      'With the new way, there’s no longest sentence anymore. Six short rules, and you’ll never have seen them all.',
    ),
  ],
  1719: [
    hands(
      'Let a sentence grow',
      'Each step replaces one open name with one of its ways. You decide which open name goes first, the leftmost or the rightmost. The tree grows along.',
      sim(
        'derive',
        {},
        'Take a sentence with *brackets* in it, and grow it to the end from both sides. Then compare the trees.',
        'both=1 brackets=1',
      ),
    ),
    hands(
      'Walk down the same tree',
      'The tree is a list with lists in it: first a name, then its parts. In each round, one open part of the line is replaced with what’s below it.',
      python(
        `tree = ["sum", ["sum", ["part", "2"]], "+", ["part", "3"]]
side = "left"        # try "right"

line = [tree]
while True:
    print(show(line))
    open_parts = [i for i, piece in enumerate(line)
                  if type(piece) == list]
    if not open_parts:
        break
    at = open_parts[0] if side == "left" else open_parts[-1]
    line[at:at + 1] = line[at][1:]`,
        'Replace the open part on the `"right"` first.',
        'side = "left"        # try "right" ~> side = "right"',
        'sum + 3',
        `def show(line):
    return " ".join(p[0] if type(p) == list else p for p in line)
`,
      ),
      'The lines in the middle are different, and the first and the last one are the same. The tree never changed at all.',
    ),
  ],
  1720: [
    hands(
      'Leaf through the trees',
      'Type a sentence, and you’ll see every single tree that the rules allow for it, with what it would mean. There are two languages: sums, and orders for the lamp.',
      sim(
        'twotrees',
        {},
        'With `10 - 4 - 3`, there are two trees. Write a sum that has at least *14*.',
        'trees>=14',
      ),
    ),
    hands(
      'The late ships from Norway',
      'Nel wants all ships from Norway or Denmark that are late. The question looks fine in English. The database reads it a little differently.',
      sql(
        `select name, flag, late
from ships
where flag = 'Norway' or flag = 'Denmark'  -- try ( ) around
  and late = 1;`,
        'Put brackets around the two flags, so that both have to be late.',
        "where flag = 'Norway' or flag = 'Denmark'  -- try ( ) around ~> where (flag = 'Norway' or flag = 'Denmark')",
        '/^Freya \\| Norway \\| 1\\nMols \\| Denmark \\| 1$/',
        `create table ships (name text, flag text, late int);
insert into ships values ('Freya', 'Norway', 1), ('Solan', 'Norway', 0),
  ('Mols', 'Denmark', 1), ('Ribe', 'Denmark', 0), ('Tern', 'Iceland', 1);
`,
      ),
      'For SQL, `and` is stronger than `or`. So it had read “from Norway, or else both Danish and late”. The question was never unclear to the database, only to us.',
    ),
  ],
  1721: [
    hands(
      'Set the strengths',
      'Every sign has a strength, and a side it groups from. Change them, and the tree below rearranges itself.',
      sim(
        'tighter',
        {},
        'Without a single bracket, make `2 + 3 * 4 - 1` come out as *19*.',
        'result=19 same=1',
      ),
    ),
    hands(
      'Is this in order?',
      'In math class, `9 > 5 > 2` is a perfectly good statement, and it’s true. JavaScript has no rule for it as a whole. It takes the first two and carries on with the answer.',
      js(
        `const high = 9, middle = 5, low = 2

const inOrder = high > middle > low  // try high > middle && middle > low

console.log('is', high, 'greater than', middle, '?', high > middle)
console.log('and is that answer greater than', low, '?', true > low)
console.log('in order:', inOrder)`,
        'Say it in a way that leaves nothing to group: `high > middle && middle > low`.',
        'const inOrder = high > middle > low  // try high > middle && middle > low ~> const inOrder = high > middle && middle > low',
        'in order: true',
      ),
      'Grouped from the left, it asks whether “true” is greater than 2. Python has an extra rule for such chains. In JavaScript and C, you have to spell it out.',
    ),
  ],
  1722: [
    hands(
      'Hang up the else',
      'The keeper before Nel left this program behind. It’s supposed to do nothing when there’s fog and no ship. Switch the rule and the brackets, and look at all four kinds of weather.',
      sim(
        'whoseelse',
        {},
        'Get all four right in a language where an else belongs to the *nearest* if, as in nearly all of them.',
        'right=4 near=1',
      ),
    ),
    hands(
      'The space tells a lie',
      'This is real C, and you can see what the author wanted: the else is lined up with the first if. There’s no fog, so it should print “dark”.',
      c(
        `#include <stdio.h>

int main() {
  int fog = 0, ship = 1;

  if (fog)              // try { at the end of this line
    if (ship)
      printf("flash\\n");
  else                  // and } in front of this else
    printf("dark\\n");

  printf("that's all\\n");
  return 0;
}`,
        'Put the inner if into brackets: a `{` after `if (fog)`, and a `}` before the `else`.',
        `  if (fog)              // try { at the end of this line ~>   if (fog) {
  else                  // and } in front of this else ~>   } else`,
        'dark',
      ),
      'Nothing was printed, not even an error. The compiler had hung the else on the inner if, and that one was never reached.',
    ),
  ],
  1723: [
    hands(
      'Get the map lost',
      'First, there’s a map like in the last unit, with one circle for every depth. Below it, there’s a pile. Both read the same brackets and say whether they fit.',
      sim(
        'pilecount',
        {},
        'With *three* circles, find brackets that are perfectly fine, and still confuse the map. Then try `([)]`, and see who falls for that.',
        'circles=3 deep=1',
      ),
    ),
    hands(
      'The pile in nine lines',
      'Every editor that marks a missing bracket does this. An opening one goes on the pile. A closing one has to fit the one on top.',
      js(
        `const partner = { ')': '(', ']': '[', '}': '{' }

const fits = (text) => {
  const pile = []
  for (const sign of text) {
    if ('([{'.includes(sign)) pile.push(sign)
    if (partner[sign] && pile.pop() !== partner[sign])
      return false
  }
  return true            // try pile.length === 0
}

for (const text of ['flash(size[0])', '([)]', 'flash((3)'])
  console.log(text, '→', fits(text))`,
        'It says that `flash((3)` is fine, although one bracket is still open. At the end, the pile has to be empty.',
        'return true            // try pile.length === 0 ~> return pile.length === 0',
        'flash((3) → false',
      ),
      'There are two ways to be wrong: the wrong one on top, or somebody left over at the end. Most homemade versions forget the second.',
    ),
  ],
  1724: [
    hands(
      'Write the rules',
      'Three rules are there already, and they’re enough for `a = 2`. Change them and add your own, until all sentences are read as they should be. The first rule is where everything starts.',
      sim(
        'rulebench',
        {},
        'Get all *eleven* right. Some of the sentences are nonsense, and your rules should refuse those.',
        'right=11',
      ),
    ),
    hands(
      'JSON in three rules',
      'You’ve seen JSON everywhere. Its grammar fits on a postcard. Here’s a part of it, with a small function that checks whether a text follows the rules.',
      python(
        `rules = {
    "value": ["number", "text", "[ ]", "[ items ]"],  # try "true"
    "items": ["value", "value , items"],
}

for line in ['[ 1 , "fog" ]',
             '[ [ ] , [ 2 ] ]',
             '[ 1 , 2 , ]',
             '[ true , 3 ]']:
    print(line, "→", fits("value", line.split()))`,
        'It doesn’t know `true` yet. Add it as another way for a value.',
        '"[ items ]"],  # try "true" ~> "[ items ]", "true"],',
        '[ true , 3 ] → True',
        `def fits(name, words):
    if name == "number":
        return len(words) == 1 and words[0].isdigit()
    if name == "text":
        return len(words) == 1 and words[0][0] == '"'
    if name not in rules:
        return words == [name]
    return any(row(way.split(), words) for way in rules[name])

def row(way, words):
    if len(way) == 1:
        return fits(way[0], words)
    return any(fits(way[0], words[:cut]) and row(way[1:], words[cut:])
               for cut in range(1, len(words)))
`,
      ),
      'The comma at the end of `[ 1 , 2 , ]` is refused, and you can see why: after a comma, the rules want more items. If you’d like to allow it, that’s one more way.',
    ),
  ],
} as Record<number, [Page, Page]>
