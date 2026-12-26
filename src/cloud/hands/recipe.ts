import { hands, sim, type Page } from '../../read/model.ts'
import { js, python, shell, sql } from '../../run/model.ts'

export default {
  1612: [
    hands(
      'Four settings, three surprises',
      'On the left is what was once written down. On the right is what’s really running. For each difference, decide which side is right. The little note tells you who changed it.',
      sim(
        'clicked',
        {},
        'Recipe and cloud match again, and each difference was settled sensibly.',
        'apart=0 wise=1',
      ),
    ),
    hands(
      'Find the differences every morning',
      'Two text files can be compared in a blink. `<` marks what’s only in the recipe, `>` what’s only in the cloud. If everything matches, `diff` says nothing at all.',
      shell(
        `echo "door22 = everybody
size = medium" > cloud.txt    # try office here

if diff recipe.txt cloud.txt
then echo "All as written"
else echo "Somebody clicked something"
fi`,
        'Close the door in the cloud again: `door22 = office`.',
        'door22 = everybody ~> door22 = office',
        'All as written',
        'recipe.txt=door22 = office\\nsize = medium',
      ),
      'No clever program is needed for that, just two texts. That’s the first advantage of a recipe: you can compare it.',
    ),
  ],
  1613: [
    hands(
      'Read the plan, then sign it',
      'You’re changing the recipe of a small shop. Next to each change, the plan says what would happen: `+` new, `~` changed, `-` gone, `±` thrown away and built again.',
      sim(
        'planfirst',
        {},
        'Make the machine larger, add one for printing, and carry it out without losing anything.',
        'done=1 changed>=1 added>=1 lost=0',
      ),
    ),
    hands(
      'A planner in ten lines',
      'The program compares what’s there with what should be there. It looks at names only. So what does it do if you just give something a nicer name?',
      python(
        `cloud  = {"photos": "2 TB", "shop": "medium"}
recipe = {"photos": "2 TB", "shop": "large"}  # try images

for name in recipe:
    if name not in cloud:
        print("+", name, "is created, empty")
    elif recipe[name] != cloud[name]:
        print("~", name, cloud[name], "->", recipe[name])

for name in cloud:
    if name not in recipe:
        print("-", name, "is deleted, with", cloud[name])`,
        'In the recipe, call the photos `"images"` from now on.',
        'recipe = {"photos" ~> recipe = {"images"',
        '+ images is created, empty\n~ shop medium -> large\n- photos is deleted, with 2 TB',
      ),
      'For you, it’s a new name. For the planner, one thing has disappeared and another has turned up. Real tools have a command for renaming, and you only think of it if you read the plan.',
    ),
  ],
  1614: [
    hands(
      'Seven things, and which goes first?',
      'An arrow points to whatever has to be there first. Everything that you put into one round is built at the same time, and a round takes as long as its slowest part.',
      sim(
        'needs',
        {},
        'Build all seven things within 12 minutes, without anything failing.',
        'done=7 failed=0 minutes<=12',
      ),
    ),
    hands(
      'The tool works out the order',
      'You only write down what needs what. In each round, the program builds everything whose needs have been met. Then you add one little arrow too many.',
      js(
        `const needs = {
  network: [],                 // try ["shop"]
  database: ["network"],
  bucket: [],
  shop: ["database", "bucket"],
}
const built = []
while (built.length < 4) {
  const ready = Object.keys(needs).filter(thing =>
    !built.includes(thing) &&
    needs[thing].every(need => built.includes(need)))
  if (!ready.length) { console.log("stuck in a circle"); break }
  console.log("same time:", ready.join(", "))
  built.push(...ready)
}`,
        'Let the network need the shop: `network: ["shop"]`.',
        'network: [],                 // ~> network: ["shop"],           //',
        'same time: bucket\nstuck in a circle',
      ),
      'The shop waits for the database, that waits for the network, and that waits for the shop. No order in the world helps there. One arrow has to go.',
    ),
  ],
  1615: [
    hands(
      'Two cooks, one notebook',
      'The tool notes down what it has built. Ida and Theo both want to add machines, on the same afternoon. Let both read before either of them writes, and see what’s left.',
      sim(
        'statelock',
        {},
        'Both try at the same time, one has to wait, and there are nine machines in the end.',
        'real=9 lost=0 waited>=1',
      ),
    ),
    hands(
      'Has anybody written since?',
      'Another way without waiting: each entry has a number. Whoever writes says which number they had read. If it’s no longer right, they have to look again.',
      python(
        `notebook = {"machines": 4, "number": 1}
check = False            # try True

def write(who, plus, seen):
    if check and seen["number"] != notebook["number"]:
        print(who, "has to look again")
        seen = dict(notebook)
    notebook["machines"] = seen["machines"] + plus
    notebook["number"] += 1
    print(who, "wrote", notebook["machines"])

ida, theo = dict(notebook), dict(notebook)   # both read 4
write("Ida", 2, ida)
write("Theo", 3, theo)`,
        'Turn on the check: `check = True`.',
        'check = False            # ~> check = True             #',
        'Ida wrote 6\nTheo has to look again\nTheo wrote 9',
      ),
      'Without the check, there was no error message. Two machines were simply missing. That’s exactly why a tool has to insist on it.',
    ),
  ],
  1616: [
    hands(
      'Rehearse in the same play',
      'The recipe is the same for all three kitchens, with gaps in curly brackets. Fill in the values: small for testing, like the real thing for the rehearsal, and large for the live shop.',
      sim(
        'kitchens',
        {},
        'All three kitchens have enough room, stay within budget and survive what they have to.',
        'good=3',
      ),
    ),
    hands(
      'Fill in the gaps',
      'One recipe with two gaps, and one small file of values for each kitchen. The command takes the values and puts them into the recipe.',
      shell(
        `kitchen=test             # try live
source $kitchen.values   # brings along size and count

echo "Recipe for $kitchen:"
sed "s/{size}/$size/; s/{count}/$count/" recipe.txt`,
        'Cook for the `live` shop.',
        'kitchen=test             # ~> kitchen=live             #',
        'Recipe for live:\nmachine shop\n  size  = large\n  count = 5',
        'recipe.txt=machine shop\\n  size  = {size}\\n  count = {count}\ntest.values=size=small\\ncount=1\nlive.values=size=large\\ncount=5',
      ),
      'The recipe hasn’t changed by a single letter. If it worked in the test kitchen, only two numbers can still be wrong.',
    ),
  ],
  1617: [
    hands(
      'Four machines become twins',
      'Each of these machines has been repaired by hand for years. Replace one, and something may be missing. Put into the recipe what’s really needed, and leave out what’s dangerous.',
      sim(
        'replaceit',
        {},
        'All four are new and alike, can do everything, and none has something dangerous.',
        'kinds=1 fresh=4 works=4 junk=0',
      ),
    ),
    hands(
      'How many kinds are there?',
      'Five machines go through three updates. If they’re repaired one by one, each update misses one of them. If they’re replaced, they all come from the same mold.',
      js(
        `const replace = false          // try true
let machines = ["v1", "v1", "v1", "v1", "v1"]

for (const update of ["v2", "v3", "v4"]) {
  const missed = Number(update[1])   // was off at the time
  machines = machines.map((old, i) =>
    replace ? update
            : i === missed ? old : old + "+" + update)
}
const kinds = new Set(machines)
console.log("different kinds:", kinds.size)
kinds.forEach(kind => console.log(kind))`,
        'Replace the machines instead of repairing them: `true`.',
        'const replace = false          // ~> const replace = true           //',
        'different kinds: 1\nv4',
      ),
      'Three small gaps, and already there are four kinds of machines. With every kind, a fault can look different. With just one kind, you only have to find it once.',
    ),
  ],
  1618: [
    hands(
      'Prepare for a bad Thursday',
      'On Thursday at 8 am, the whole account will be gone, and in the evening, visitors want to order books again. You still have eight days to prepare. What do you do with them?',
      sim(
        'fromnothing',
        {},
        'Be back within 12 hours, with at most eight days of preparation.',
        'hours<=12 days<=8',
      ),
    ),
    hands(
      'What’s missing from the copy?',
      'The shop’s back. The last copy was made at 3 am, and the outage was at 8. The list of payments comes from the bank, so it’s complete. Compare the two.',
      sql(
        `SELECT payments.time, payments.name, payments.dollars
FROM payments
LEFT JOIN orders ON orders.nr = payments.nr
WHERE orders.nr IS NOT NULL    -- try IS NULL
ORDER BY payments.time;`,
        'Show the payments that have no order: `IS NULL`.',
        'IS NOT NULL    -- ~> IS NULL        --',
        '05:40 | Mina | 24\n07:15 | Noor | 61',
        'payments(nr, time, name, dollars): 1, 01:20, Eva, 38; 2, 02:55, Ben, 19; 3, 05:40, Mina, 24; 4, 07:15, Noor, 61\norders(nr, name): 1, Eva; 2, Ben',
      ),
      'Two people have paid, and the shop knows nothing about it. “It’s running again” isn’t the end. The end is when Mina and Noor have received a message.',
    ),
  ],
} as Record<number, [Page, Page]>
