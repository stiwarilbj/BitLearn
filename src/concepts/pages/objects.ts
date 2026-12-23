import { python } from '../../run/model.ts'
import { bars, heat } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  lanes,
  lesson,
  links,
  loop,
  machine,
  note,
  page,
  sim,
  stack,
  strip,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const objects = [
  lesson(
    [
      page(
        'Two names for one dog',
        `At home, the dog is called Rex, and the neighbors call him Fluffy. If the neighbors cut Fluffy’s hair, Rex comes home with short hair. It’s one dog with two names.

In Python, Java and JavaScript, variables are such names. They’re [[references|reference]] and not boxes with something in them. *b = a* doesn’t give you a second dog.`,
        links('a|b', 'The list', '0>0|1>0', 'Names|Object'),
      ),
      page(
        '“By value or by reference?”',
        `It's a popular trick question, because both answers are a bit wrong. Step through the program and watch the arrows. When the function starts, *x* and *a* point to the same list.

So *append* changes the list, and the caller notices. Giving *x* a new list only moves the name, and nobody outside notices. Say it in your own words: *the function gets a copy of the reference*. That explains all the cases.`,
        sim(
          'code',
          {
            code: `def add(x):
    x.append(4)

a = [1, 2, 3]
add(a)
print(len(a))`,
            objects: true,
          },
          'Change the line in the function so that *a* keeps its three items. Tip: `x + [4]` makes a new list.',
          'answer=3 ended=1',
        ),
      ),
    ],
    [
      page(
        'The default that remembers',
        `This one shows up in every other Python interview. What does the second call print?

If you see a list or a dictionary as a default value, you’ve found the bug. The usual cure is *None*, with a new list made inside the function.`,
        python(
          `def add(item, basket=[]):
    # This list was made only once, when the function was defined.
    basket.append(item)
    return basket

add(1)
print(add(2))`,
          'Make a new list instead: `basket = basket + [item]`.',
          'basket.append(item) ~> basket = basket + [item]',
          '[2]',
        ),
      ),
      page(
        'See it in code',
        `Here’s the function from the last page. The list in the first line exists only once, for all calls.

You can fix it in two lines. It’s worth practicing until you can do it without thinking. Then you’ll have time to explain *why*, and that’s the part that counts.`,
        code(
          'def add(item, basket=[]):   # once!\n    basket.append(item)\n    return basket\n\ndef add(item, basket=None):\n    if basket is None:\n        basket = []     # a new one',
          [0],
          'Before and after',
        ),
      ),
    ],
    [],
    [
      'Passing an object to a function hands over a second name for the same thing, not a copy. Does the line change the thing, or only the name?',
      'The caller’s list has to stay as it is. So may the function touch it, or should it get one of its own?',
    ],
    [
      'You notice a change to the object. You don’t notice a change to the name.',
      'A new list gets a new name, and the old one is left in peace.',
    ],
    'It changes the list itself.|This, too, goes to the shared list.|Only the name moves on.|It makes a new list from the old one.',
  ),
  lesson(
    [
      page(
        'The file cabinet',
        `A letter from *Meyer* goes into the drawer M. Later, the name’s crossed out and *Baker* is written on it. If you look for Baker, you go to B. There’s nothing there. If you look for Meyer, you go to M, and find a letter from Baker. Also wrong.

A [[hash table]] is this cabinet. The drawer’s calculated from the key, once, when it’s filed.`,
        links('Meyer|Baker', 'Drawer M|Drawer B', '0>0|1>1', 'Key|Where it’s filed'),
      ),
      page(
        'The two rules',
        `If you write your own class and want to use it as a key, there are two rules to follow.

The second one is what people forget most often. Then the same thing suddenly appears twice in a set.`,
        tiles(
          'The key never changes=Its hash has to stay **the same for as long as it’s in there**.|Equal things, equal hashes=If you define *equals*, you have to define the **hash** as well.',
        ),
      ),
    ],
    [
      page(
        'What does Python do about it?',
        `You try to use a list as a key. Run it and see what happens. It's an unusual error message the first time you see it, but it protects you from a bug that would take you days to find.

*Unhashable* means that there's no fixed number for it, because the list could change at any time. A tuple can't change, so Python accepts it. If you only need the list as a key, make a tuple out of it at that moment.`,
        sim(
          'code',
          {
            code: `seen = {}
place = [3, 4]
seen[place] = True
print(len(seen))`,
          },
          'Repair the program, so that it prints 1.',
          'answer=1 ended=1 failed=0',
        ),
      ),
      page(
        'What if I need a list as a key?',
        `Turn it into a *tuple*. That’s a list that can’t be changed any more. For a square on a board, *(3, 5)* is perfect.

This comes up all the time, for example if you want to remember which squares you’ve already visited. But careful: a tuple with a *list inside* won’t do either. The outside can’t change, but the inside can.`,
        code(
          'seen = set()\nseen.add((3, 5))      # fine\nseen.add([3, 5])      # TypeError\nseen.add((3, [5]))    # TypeError, too',
          [1],
          'Python',
        ),
      ),
    ],
    [],
    [
      'A dictionary files each key under its hash. If you change the key afterward, it’s in the wrong drawer. What has to happen first for that?',
      'A good key never changes. Which of these can’t be changed any more once it’s been made?',
    ],
    [
      'The entry is still there. It’s just that nobody looks in the right drawer.',
      'Whatever can’t change is always found again.',
    ],
    'It starts out in the right place.|That’s the mistake.|The new name gives another drawer.|The entry’s in drawer 3.',
  ),
  lesson(
    [
      page(
        'The rubber duck',
        `It looks like a duck, floats like a duck, and squeaks. But if you need eggs, you’ve got a problem. A thing can have the right shape and still not do what you were counting on.

With types, it’s the same. The compiler checks whether a function called *write* exists. Whether it really writes anything, it can’t check.`,
        versus(
          'What the compiler sees: Is there a write()?; Do the types match?',
          'What you count on: Is it saved?; Can I read it again?',
        ),
      ),
      page(
        'The L in SOLID',
        `There’s a name for it: the *Liskov substitution principle*. In plain words: if someone expects a bird, any bird must do.

Two questions are enough to check it. Does it ask for *more* than was agreed? Does it deliver *less*?`,
        python(
          `birds = ["eagle", "penguin"]  # who promises to fly?
can_fly = ["eagle", "swallow"]

broken = [b for b in birds if b not in can_fly]
# Better not to promise it than to break it.
print("broken promise:" if broken else "all of them fly", *broken)`,
          'Turn it around: only flying birds promise `fly`.',
          'birds = ["eagle", "penguin"] ~> birds = ["eagle", "swallow"]',
          'all of them fly',
        ),
      ),
    ],
    [
      page(
        'Make the promise smaller',
        `The cure is usually not in the penguin. It’s in the bird.

Small [[interfaces|interface]] are easier to keep. That’s the *I* in SOLID, by the way.`,
        compare(
          'One big promise=*Bird*: eat, sleep, **fly**. The penguin can’t keep it.',
          'Several small ones=*Bird*: eat, sleep. *Flyer*: fly. **Everyone promises only what they can do.**',
          stack('Bird: eat, sleep, fly|Penguin?', 1),
          stack('Flyer: fly|Bird: eat, sleep|Penguin', 2),
        ),
      ),
      page(
        'When you’re asked about SOLID',
        `Don’t recite five definitions. Take the letter you understand best, and tell a story about it. *We once had a read-only file that pretended to be writable…*

An interviewer has heard the definitions a hundred times. An example shows that you’ve run into the problem yourself. And if you only remember three of the letters, that’s fine, as long as you can explain them.`,
        talk(
          'Interviewer: What’s the L in SOLID?|You: If I expect a bird, any bird must do. A penguin that can’t fly breaks that.',
        ),
      ),
    ],
    [],
    [
      'A type is a promise and not just a list of functions. What does someone rely on who writes to a file?',
      'The importer only wants to read. Who can do that? And does it matter if they can do more?',
    ],
    [
      'It’s not enough to have the same functions. They have to keep the promise as well.',
      'Ask only for what you really need. Then more things will fit.',
    ],
  ),
  lesson(
    [
      page(
        'The wardrobe',
        `Three shirts and three pairs of pants. Do you own nine outfits, or six pieces of clothing? You bought six pieces. The nine outfits come from putting them together.

If you write a class for each combination, you’re buying nine outfits that are sewn together. That’s [[inheritance]] in the wrong place. With [[composition]], you buy the pieces.`,
        heat(
          'Shirt 1|Shirt 2|Shirt 3',
          'Pants A|Pants B|Pants C',
          [
            [1, 1, 1],
            [1, 1, 1],
            [1, 1, 1],
          ],
          'Six pieces, nine outfits',
        ),
      ),
      page(
        'Watch it grow',
        `A café has six drinks, and more and more kinds of milk to go with them.

With only one kind of milk, separate parts even look like more work. That’s why this mistake is so common: at the beginning, it doesn’t look like one.`,
        dial(
          'Kinds of milk',
          [1, 10, 1],
          (n) =>
            'With {} kind' +
            (n > 1 ? 's' : '') +
            ' of milk, that’s **' +
            6 * n +
            '** classes for the pairs, or **' +
            (6 + n) +
            '** separate parts.',
          (n) => bars('Pairs|Parts', [6 * n, 6 + n], 'Classes to write', '', 60),
        ),
      ),
    ],
    [
      page(
        '“Is a” or “has a”',
        `Say the sentence out loud, and you’ll usually hear which one is right.

If you hesitate, take *has a*. You can swap a part later. You can’t swap your parents.`,
        tiles(
          'A dog … an animal.=**Is an** animal. Inheritance fits.|A car … an engine.=**Has an** engine. Put it in as a part.|A report … a PDF exporter.=**Has an** exporter. Tomorrow, it’ll have a different one.|A manager … an employee.=Hm. Today, yes. What about when the **role changes**?',
        ),
      ),
      page(
        'In defense of inheritance',
        `*Prefer composition over inheritance.* Everyone knows this sentence. If you only repeat it, you’ll be asked: *so inheritance is bad?*

No. If something really *is* a special case and stays one, it’s short and clear. Exceptions are a good example: a *FileNotFoundError* is an *OSError*, and will always be. Name a case where you’d use it. Then it’s clear that you’re thinking, and not reciting.`,
        stack('FileNotFoundError|OSError|Exception'),
      ),
    ],
    [
      page(
        'Swap a part while it’s running',
        `There’s one more advantage. A part can be replaced while the program runs, for example in a test.

You’ll see that again in the unit about testing. Code that’s put together from parts is easy to test.`,
        compare(
          'In real life=The report has a part that **sends emails**.',
          'In a test=The report gets a part that only **writes down** what it would have sent.',
          machine('Report', 'THE Mailer', 'Real email'),
          machine('Report', 'A FAKE Mailer', 'A note'),
        ),
      ),
    ],
    [
      'If two things vary independently, don’t write a class for every combination. Do you multiply, or do you add?',
      'It’s about pairs against parts. With three exporters, how many themes do you need for 15 pairs?',
    ],
    [
      'Combinations multiply, and parts only add up.',
      'The more variants there are, the more the parts pay off.',
    ],
  ),
  lesson(
    [
      page(
        'The door that closes by itself',
        `You leave the house in a hurry, because it’s burning. Do you think about locking the door? Of course not. That’s why fire doors have a spring: they close *no matter why* you ran through.

An open file is such a door. If the program jumps out because of an error, the line with *close()* is simply never reached.`,
        code(
          'f = open("data.txt")\nparse(f)        # fails here\nf.close()       # never reached',
          [1],
          'Python',
        ),
      ),
      page(
        'The spring on the door',
        `In Python, it’s *with*, in Java, *try-with-resources*, and in Go, *defer*. The idea is always the same.

You write *open* once, and the closing comes for free. It doesn’t get any better than that.`,
        compare(
          'Everything’s fine=Open, read, **close**, carry on.',
          'Something breaks=Open, error, **close**, pass on the error.',
          strip('open|read|close|go on', [2]),
          strip('open|error|close|raise', [2]),
        ),
      ),
    ],
    [
      page(
        'Why not wait for the garbage collector?',
        `It’ll clean up at some point, and files get closed along the way. So why not simply wait for that?

Memory can wait. Files, connections and [[locks|lock]] can’t.`,
        python(
          `close = False  # try True
allowed, open_, n = 1024, 0, 0

for n in range(1, 5001):
    open_ += 1
    if open_ > allowed:
        print("too many open files at number", n)
        break
    if close:
        open_ -= 1  # you never know when a cleaner would do it
else:
    print("opened", n, "files")`,
          'Close them right away: set `close` to `True`.',
          'close = False ~> close = True',
          'opened 5000 files',
        ),
      ),
      page(
        'What if closing goes wrong, too?',
        `A question for advanced levels: you’re writing a file, and at the very end, *close()* fails because the disk is full.

Then the data may not have been saved, although every *write* seemed to work. So errors when closing are real errors. If you’re writing something important, check them. Hardly anyone thinks of this, and it makes a good impression if you do.`,
        lanes('Program|Buffer|Disk', '0>1 write: ok|0>1 write: ok|1>2x Disk full|1>0 close fails'),
      ),
    ],
    [],
    [
      'Something goes wrong between opening and closing. Which way out does the program take, and does it still pass by the closing?',
      'The error is raised inside. Who gets to do something first: the cleanup or the one who catches it?',
    ],
    ['If closing is tied to leaving, no error can skip it.', 'First clean up, then pass on the error.'],
  ),
  lesson(
    [
      page(
        'How many people have the key?',
        `The club writes down how many members have a key to a room. If the last one gives theirs back, the room’s rented out again. It’s easy and quick, and nobody has to walk through the building.

That’s [[reference counting]]. Python works like this, and so do Swift and *shared_ptr* in C++. Each object knows how many refer to it.`,
        links('a|b|c', 'List, count 3', '0>0|1>0|2>0'),
      ),
      page(
        'When it goes wrong',
        `Two rooms, and the key to each one is in the other. Nobody from outside can get in any more.

According to the list, everything’s in order. In reality, nobody will ever get in again.`,
        walk(
          'Start=Two objects. A name leads to the first, and they point to each other.|Counts=The first one has 2, and the second has 1.|The name goes=The first one now has 1. The second still has 1.|Forever=Neither gets to 0. **They stay, although nobody can reach them.**',
        ),
      ),
    ],
    [
      page(
        'Two ways to clean up',
        `Each has a weakness. That’s why Python uses both.

A good sentence for an interview: *counting is quick and local, tracing is thorough and takes breaks*.`,
        compare(
          'Counting=Cleans up **right away**. But it can’t see circles.',
          'Tracing=Starts from the names and marks all that it can **reach**. The rest goes, circles too. But it takes a moment.',
          note('Counts', 'A: 1|B: 1'),
          note('Reachable?', 'A: no|B: no'),
        ),
      ),
      page(
        'Where do circles come from?',
        `They’re more common than you’d think. A parent knows its children, and each child knows its parent. A window knows its button, and the button knows the window.

If there’s no second collector, as in Swift, you have to break the circle yourself. One of the two directions becomes *weak*: it doesn’t count. Usually, it’s the one that goes up, from the child to the parent.`,
        loop('Parent|Child'),
      ),
    ],
    [],
    [
      'Reference counting frees an object when nobody refers to it any more. A pair that points at each other can fool it. Count the arrows that *arrive*.',
      'Cut the only connection from the outside, and then count again. What count does each one still have?',
    ],
    [
      'Counting only sees how many arrows there are, not where they come from.',
      'Two that hold on to each other never reach zero.',
    ],
    'The count is at zero.|Each one keeps the other at 1.|Someone still needs it.',
  ),
  lesson(
    [
      page(
        'Counting cars',
        `How many cars go by in a day? You need a sheet of paper and a pencil. For every car, you make a mark. You don’t keep the cars.

It sounds silly, but that’s exactly what many programs do. They load ten million rows into memory, just to add up one column. A [[stream]] hands you one after the other. You take it, use it, and let it go.`,
        machine('Row|Row|Row', 'ADD Total', '4,812'),
      ),
      page(
        'How big is the difference?',
        `Each row takes 1 KB. How much memory do you need for a total?

On your own computer, with a thousand rows, you don’t notice anything. Then comes the first big customer.`,
        dial(
          'Rows',
          '1000|100000|10000000',
          (n) =>
            'With {} rows, keeping all of them takes **' +
            (n / 1000).toLocaleString('en-US') +
            ' MB**. As a stream, it’s still **1 KB**.',
        ),
      ),
    ],
    [
      page(
        'What can’t be streamed?',
        `Not everything works in one pass. For which one do you need more?

If you’re asked whether something can be streamed, ask yourself: *what do I need to remember from all that’s gone by?*`,
        tiles(
          'Sum, count, maximum=**One number** is enough.|Average=**Two** numbers: the total and how many.|Median=Exactly? Then you need **nearly everything**.|The ten largest=A **heap** with ten places.',
        ),
      ),
      page(
        'The trap with “yield”',
        `In Python, a function with *yield* is a stream. It’s elegant, and it has a catch: you can go through it only once.

The second time, it’s empty, *without an error message*. If you need the total and then the maximum, you have to find both in the same pass. Or you store the data after all, if there’s little enough of it.`,
        code(
          'rows = (len(line) for line in file)\ntotal = sum(rows)\nlongest = max(rows)   # ValueError: empty',
          [2],
          'Python',
        ),
      ),
    ],
    [],
    [
      'A total needs only one number at a time. What would you have to keep if you didn’t want to keep the records?',
      'What’s fixed, and what grows with the batch? Take the fixed part off first, and then divide.',
    ],
    [
      'Anything you’ve already added up, you can let go.',
      'The size of the batch is a choice, and the memory is your limit.',
    ],
  ),
  lesson(
    [
      page(
        'A copied map with a pin in it',
        `You copy a treasure map. On it, there’s an arrow: *see the note under the stone*. Now both maps have the arrow. But there’s only one stone, and only one note.

If someone changes the note, it’s different for both. That’s a [[shallow copy]]. A deep copy would also have copied the note and put it under a second stone.`,
        links('Map|Copy of the map', 'The note', '0>0|1>0'),
      ),
      page(
        'Shallow or deep?',
        `A copy is made, and only then is something changed. Still, the original changes along with it. Step through it and look at the arrows: *b* is a new list, but the lists inside it are the old ones.

That's a shallow copy. A deep one copies what's inside as well, down to the last detail, and that can take a long time. So the honest answer to *which one's better?* is: it depends on what's inside. If it can't change, sharing is fine.`,
        sim(
          'code',
          {
            code: `a = [[1, 2], [3]]
b = a[:]
b[0].append(9)
print(len(a[0]))`,
            objects: true,
          },
          'Change the second line so that *a* stays as it was, with two numbers in its first list.',
          'answer=2 ended=1',
        ),
      ),
    ],
    [
      page(
        'Where you’ll run into it',
        `In a shop, the order stores the address. A month later, the customer moves. What’s on the old invoice?

That’s not a detail. An invoice is a document, and it mustn’t change afterward.`,
        python(
          `customer = {"address": ["Rome"]}
invoice = customer["address"]  # a link, not a copy

customer["address"][0] = "Oslo"  # Ann moves in May
# The invoice from March should still say what it said.
print("invoice:", invoice[0])`,
          'Copy it when you order: `list(customer["address"])`.',
          'invoice = customer["address"] ~> invoice = list(customer["address"])',
          'invoice: Rome',
        ),
      ),
      page(
        'Things that can’t change',
        `There’s a way to avoid all this: objects that nobody can change. Then it doesn’t matter how many share them.

Strings and tuples in Python are like that. If you want something different, you make a new one. Many modern languages and frameworks rely on it, because it makes whole classes of bugs impossible. The price: a few more objects.`,
        versus(
          'Can change: Copy before sharing; Watch who writes',
          'Can’t change: Share freely; Make a new one',
        ),
      ),
    ],
    [
      page(
        'Names, objects, cleanup',
        `Nearly all the questions in this unit come down to one: *who else knows this object?*

Now we’ll leave the computer. What happens when you type in an address and press Enter?`,
        tiles(
          'Two names, one object?=Then a change through one is visible **through the other**.|Mutable keys?=They end up in the **wrong drawer**.|Who closes the file?=The **with**, no matter what happens.|Why isn’t it freed?=Something can **still reach it**. Or it’s a circle.',
        ),
      ),
    ],
    [
      'A shallow copy copies the outer box, and whatever’s inside is still shared. Which line reaches *into* something that both have?',
      'The inner object must not be shared any more. What needs to happen to it before someone changes it?',
    ],
    [
      'What’s inside belongs to both, until someone copies it, too.',
      'A real snapshot needs its own copy of every part that can change.',
    ],
    'It changes only the outer box.|This one goes right into the shared part.|The original gets a different one.|A new entry on the outside.',
  ),
]
