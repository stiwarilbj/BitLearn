import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  lesson,
  page,
  race,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, curve, row, shape, slots, spans, tree } from '../../structures/draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')
// log2 of n!
const wall = (n: number) => {
  let sum = 0
  for (let i = 2; i <= n; i++) sum += Math.log2(i)
  return Math.ceil(sum)
}
// Comparisons of an insertion sort inside the boxes, on average
const inside = (n: number, boxes: number) =>
  (n * (n - 1)) / (4 * boxes) + n - boxes * (1 - (1 - 1 / boxes) ** n)

export default {
  3039: lesson(
    [
      page(
        'Nobody can be faster than this',
        `Merge sort, quicksort, heapsort: they all end up at n · log n. Is that a coincidence? Or did nobody look hard enough?

Neither. There’s a wall, and you can prove that it’s there. Three cards can lie in six different orders. Each comparison has two answers, so it splits those six into two groups. After two questions, you can tell four groups apart at most. Six orders don’t fit. So somebody will always need a third question.`,
        shape(
          tree('(A<B?* (B<C?* ABC= (A<C?* ACB= CAB=)) (A<C?* BAC= (B<C?* BCA= CBA=)))', '', {
            calls: true,
          }),
          'Every way to sort three cards is a tree like this, with six ends. So it needs three floors',
        ),
      ),
      page(
        'The wall for more cards',
        `The number of orders explodes. But each question halves it, and that’s a strong weapon against any explosion. So the wall is lower than you’d think.`,
        dial(
          'Cards',
          '3|*4|10|52|1000',
          (n) =>
            `For {} cards, you need at least **${say(wall(n))}** questions. n · log n is ${say(n * Math.log2(n))}. ${
              n <= 4
                ? 'For so few cards, there’s still a gap.'
                : n === 10
                  ? 'The two come closer.'
                  : 'And the gap hardly matters anymore.'
            }`,
          (n) => columns(`The wall:${wall(n)}|n log n:${Math.round(n * Math.log2(n))}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'A proof about everybody',
        `Think about what this says. It isn’t about one clever sort that somebody tried. It’s about *every* sort that only asks which of two comes first, even those that nobody has invented yet.

Most of the time, we show that something works. Here, we’ve shown that nothing better can exist. It’s called a [[lower limit]], and it tells you when to stop looking. Or to change the question.`,
        formula('52!:orders|→|log₂:halve it|→|226:questions'),
      ),
    ],
    [
      page(
        'So where’s the way around?',
        `Read the proof again, like a lawyer. It only holds for sorts that *compare*. What if you ask something else?`,
        choose(
          'which of two is smaller|what number is on it|what its first letter is',
          [
            'If you ask {}, there are two answers. Half of the orders are gone, at best. That’s the wall.',
            'If you ask {}, there are a hundred answers, or a thousand. One look, and the card can go straight to its place.',
            'If you ask {}, there are 26 answers. That’s like almost five yes-or-no questions in one.',
          ],
          (i) => columns(`Possible answers:${[2, 100, 26][i]}`, '', ''),
        ),
      ),
      page(
        'What you have to give up',
        `Comparing works with anything: names, dates, songs by how much you like them. The tricks in this unit are pickier, and that’s the price.`,
        compare(
          ':scale: With comparisons=Works for everything that has an order. You only need a rule for two items. Never faster than n · log n.',
          ':hash: Without=Works for numbers, letters and things that are made of them. You have to know what’s possible. Can be as fast as n.',
        ),
      ),
    ],
  ),
  3040: lesson(
    [
      page(
        'Forty guests, five rows',
        `Oskar stands at the door with forty tickets. They should be sorted by row, from 1 to 5. Would you compare them with each other?

Of course not. You’d make five piles. Or, if you only need to know how many seats each row needs, you’d make five *tally marks*. Row 1 has nine, row 2 has seven, and so on. You look at each ticket once, and not a single one gets compared with another.`,
        shape(
          bars('row_1:9 row_2:7 row_3:11 row_4:5 row_5:8'),
          'Forty looks, and you know everything about the order',
        ),
      ),
      page(
        'Count, add up, put down',
        `How do counts turn into places? By adding them up. Here are six cards with the numbers 2 1 3 1 2 1.`,
        walk(
          'Count=Three 1s, two 2s, one 3.|Add up=The 1s begin at place 1. The 2s begin after three cards, at place 4. The 3 begins at place 6.|Put down=Go through the list. The first 2 goes to place 4, and the next 2 will go to 5.|Done=Six steps to count, three to add up, six to put down.',
          (i) =>
            shape([
              cards(['2 1 3 1 2 1', '2 1 3 1 2 1', '2* 1 3 1 2 1', '2~ 1~ 3~ 1~ 2~ 1~'][i], '', {
                from: false,
              }),
              row(
                [
                  '3/ones* 2/twos* 1/threes*',
                  '1/ones* 4/twos* 6/threes*',
                  '1/ones 5/twos* 6/threes',
                  '4/ones 6/twos 7/threes',
                ][i],
                '',
                { from: false },
              ),
              cards(['_ _ _ _ _ _', '_ _ _ _ _ _', '_ _ _ 2+ _ _', '1= 1= 1= 2= 2= 3='][i], '', {
                from: false,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Nine lines for a million cards',
        `This is [[counting sort]]. Harold Seward described it in 1954. It takes n + k steps, for n cards and k possible numbers.

Look at the last loop. It goes through the cards in their old order and hands out places from the left. So equal cards keep their order. You’ll need that in the next lesson, and it’s the whole trick there.`,
        code(
          'for card in cards:\n    count[card] += 1\n\nplace = 0\nfor number in range(k):\n    start[number] = place\n    place += count[number]\n\nfor card in cards:\n    result[start[card]] = card\n    start[card] += 1',
          [9, 10],
          'The place, and then the place after it',
        ),
      ),
    ],
    [
      page(
        'When it’s a bad idea',
        `You need one counter for *each possible* number, even for those that never come up. So look at what could be in the list.`,
        choose('ages of people|postal codes|credit card numbers', [
          'For {}, 130 counters are enough, whether there are a hundred people or a billion.',
          'For {} with five digits, it’s 100,000 counters. For a million letters, great. For fifty letters, silly.',
          'For {}, you’d need ten quadrillion counters. They wouldn’t fit into any computer, for ten cards or for a million.',
        ]),
      ),
      page(
        'You do this all the time',
        `Counting is often the better answer, even if nobody called it sorting. It’s always the same question: are there few possible values?`,
        tiles(
          ':ticket: Grades=Thirty students, six grades. You count them, and the median is right there.|:sun: Brightness=A photo has millions of pixels and 256 levels of brightness. That’s how a camera draws its chart.|:calendar: Birthdays=366 days. Whoever plans the cakes counts them per day.',
        ),
      ),
    ],
  ),
  3041: lesson(
    [
      page(
        'A thousand piles are too many',
        `Numbers up to 999 would need a thousand counters. But a number with three digits is made of three small ones. And a digit only has ten possible values.

So sort three times, with ten piles each. By the last digit, then by the middle one, then by the first. Yes, in *that* order. It feels wrong. After the first round, the list looks like complete nonsense. Hold on until the third.`,
        shape([
          row('457 355 329 436', '', { from: false, name: 'At the start' }),
          row('355* 436* 457* 329*', '', { from: false, name: 'By the last digit: 5 6 7 9' }),
          row('329+ 436+ 355+ 457+', '', { from: false, name: 'By the middle digit: 2 3 5 5' }),
          row('329= 355= 436= 457=', '', { from: false, name: 'By the first digit: 3 3 4 4' }),
        ]),
      ),
      page(
        'True after every round',
        `After each round, something is true that wasn’t before. That’s how you know it’s no accident. You just have to look at more digits each time.`,
        walk(
          'Round 1=Look only at the last digit. In that respect, the list is in order.|Round 2=Look at the last *two* digits: 29, 36, 55, 57. In order! The round only looked at the middle. But 55 and 57 kept the order from round 1.|Round 3=And now all three digits. The 3s keep 29 before 55, and the 4s keep 36 before 57.',
          (i) =>
            shape(
              row(['__5* __6* __7* __9*', '_29* _36* _55* _57*', '329= 355= 436= 457='][i], '', {
                from: false,
              }),
              ['In order, if you only see one digit', 'In order, if you see two', 'In order'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'It only works because of ties',
        `What happens to 55 and 57 in the second round? Both have a 5 in the middle. If the piles mixed them up, everything from the first round would be lost. So each round has to be *stable*.

This is called [[radix sort]], from the last digit. For decades, offices had machines that did exactly this with punched cards. One column per run, and somebody put the stacks back together, from left to right.`,
        shape(
          slots('2=329|3=436|4=|5=355* 457*|6='),
          'The second round. The 355 was in front, and it stays in front',
        ),
      ),
    ],
    [
      page(
        'How many rounds?',
        `Each round looks at every number once. So it’s the number of digits that counts, and you can choose how large a “digit” is.`,
        choose(
          '10 piles|256 piles|65,536 piles',
          [
            'With {}, a number up to 4 billion needs ten rounds. That’s one per decimal digit.',
            'With {}, it’s four rounds, because the computer stores such a number in four bytes. That’s the usual choice.',
            'With {}, two rounds are enough. But so many piles don’t fit close to the processor, so it’s often slower.',
          ],
          (i) => columns(`Rounds:${[10, 4, 2][i]}`, '', ''),
        ),
      ),
      page(
        'A hundred million numbers',
        `Four walks, each with a count and a move. Against that, a normal sort needs about 27 comparisons per number. That’s why databases and graphics cards love this one.`,
        columns('Four rounds:800|n log n:2700', 'million steps', ''),
      ),
    ],
  ),
  3042: lesson(
    [
      page(
        'How a librarian does it',
        `A cart full of books comes back. By author, please. Nobody would start with the last letter of each name. You make a pile for each *first* letter.

Then you take the A pile and sort it by the second letter. And so on, but only inside the pile. Once there’s a single book in a pile, you stop. “Quist” is probably alone under Q, and nobody has to read further than that.`,
        shape(
          slots('A=Adams Ames Avery|B=Brandt*|H=Hale Hugo|Q=Quist*|S=Sand Serra Silva'),
          'The yellow ones are done after one letter',
        ),
      ),
      page(
        'Two ways through the same words',
        `From the back or from the front? Both sort by single letters, but they behave very differently. The yellow letters are the ones that get read.`,
        flip(
          'From the back=Every round goes through *all* words, and every letter gets read. In return, it’s one simple loop, and there’s nothing to keep track of.',
          'From the front=Each pile is a little problem of its own, and it calls the same function. In return, most letters never get read.',
          shape(cells('b* r* i* d* g* e*/b* r* o* n* z* e*/v* e* l* v* e* t*')),
          shape(cells('b* r* i* d g e/b* r* o* n z e/v* e l v e t')),
        ),
      ),
    ],
    [
      page(
        'Only what’s needed',
        `How many letters do you have to read? Exactly as many as it takes to tell each word apart from its neighbors. Nobody can do it with fewer, because otherwise you couldn’t know which one comes first.

A normal sort that compares whole words starts at the first letter *every single time*. With a million web addresses that all begin with “https://www.”, that’s twelve letters for nothing, twenty times per address.`,
        columns('Every letter:48|From the front:36|Different starts:8', '', ''),
      ),
    ],
    [
      page(
        'Words have different lengths',
        `“Tea” is over where “team” still has a letter. What should you do with it? You have to decide, because there’s no fourth letter to look at.`,
        choose('before all letters|after all letters|like the letter A', [
          'If a missing letter comes {}, then “tea” comes first, just like in any dictionary.',
          'If a missing letter comes {}, you get “team” before “tea.” It’s an order, too. But nobody would find anything.',
          'If a missing letter counts {}, “tea” and “teaa” are the same word. So now you’ve lost a difference.',
        ]),
      ),
      page(
        'Sort, and you get more',
        `Piles by first letter, then by second: does it remind you of something? If you keep the piles and don’t flatten them, you’ve built a tree of letters, also known as a trie.

So sorting by letters and storing words in a tree is the same idea. Once, it leaves a list behind. The other time, it leaves something that can complete a word while you type.`,
        shape(
          tree('(· (b (br bridge= bronze=)) (v velvet=) (t (te tea= ten=)))', '', { calls: true }),
          'The piles, drawn as a tree',
        ),
      ),
    ],
  ),
  3043: lesson(
    [
      page(
        'You nearly know where it goes',
        `Somebody hands you the page number 712 of a book with a thousand pages. Would you start at the front? You’d open it at about 70%.

It’s the same with a pile of numbers that are spread out evenly. From the number alone, you can work out roughly where it will end up. So make as many boxes as there are cards, and put each card into the box for its size. That’s a [[bucket sort]]. What’s left to do is tiny.`,
        shape(
          slots('0–19=7* 3*|20–39=36*|40–59=51* 44*|60–79=78*|80–99=92* 85*'),
          'The boxes are in order. Only inside of them, two cards can still be the wrong way around',
        ),
      ),
      page(
        'As many boxes as cards',
        `A box with one card costs nothing. A box with two costs a comparison. How full do they get? That depends on how many boxes you set up.`,
        dial(
          'Boxes',
          '10|100|*1000|10000',
          (n) =>
            `A thousand cards in {} boxes: that’s ${n > 1000 ? 'a tenth of a card' : n === 1000 ? 'one' : say(1000 / n)} per box, and about **${say(inside(1000, n))}** comparisons in total. ${
              n === 10000
                ? 'But you have to walk past 9,000 empty boxes.'
                : n === 1000
                  ? 'That’s less than one per card.'
                  : 'The boxes do a part of the work.'
            }`,
          (n) => columns(`Cards:1000|Boxes:${n}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'It trusts you',
        `All of this rests on one promise: the numbers are spread out evenly. Break it, and the magic is gone.

Sort people by income, with boxes of the same width from zero to the highest. One person earns two hundred million. Suddenly, everybody else is in the first box. You’ve paid for a thousand boxes, and you still have to sort the whole town.`,
        shape(
          bars('0–20M:999* 40:0 60:0 80:0 100:0 120:0 140:0 160:0 180:0 200:1'),
          'One very rich person, and the boxes are useless',
        ),
      ),
    ],
    [
      page(
        'Can you save it?',
        `The boxes don’t have to have the same *width*. They should have about the same number of cards. But how do you know where to cut?`,
        flip(
          'Same width=Easy to calculate: one division, and you know the box. But only good if the numbers are spread out.',
          'Same number=First, take a few hundred cards at random and sort them. They show you where to put the borders. It’s called sample sort, and it’s how hundreds of computers sort together.',
          shape(spans('Boxes:0-20_940* 20-40_31 40-60_14 60-80_9 80-100_6', 100, 'thousand a year')),
          shape(spans('Boxes:0-4* 4-7* 7-11* 11-17* 17-100*', 100, 'thousand a year')),
        ),
      ),
      page(
        'You’ve seen this before',
        `Guessing the place from the value is an old friend by now. The more you know about your data, the less you have to compare.`,
        tiles(
          ':search: Searching=Opening the phone book near the back for “Zimmer.” It was called interpolation search.|:key: Hash tables=They calculate a place from a key, and mix it well so that everything’s spread out.|:clock: Calendars=One box per day. Inside a day, there are only a few appointments to sort.',
        ),
      ),
    ],
  ),
  3044: lesson(
    [
      page(
        'The table is too small',
        `A storeroom full of cards, and a table for just a few of them. Every trip to the storeroom takes forever. So it doesn’t matter anymore how many times you compare. What matters is *how many times you walk*.

It’s the same with a file of 500 gigabytes and a computer with 16 gigabytes of memory. The file is on the disk. The disk is the storeroom, and memory is the table.`,
        shape(
          spans('On disk:0-500*|In memory:0-16=', 500, 'GB'),
          'Everything has to go through the small one',
        ),
      ),
      page(
        'Two trips are enough',
        `This is how it’s done with every file that’s too large. It’s called an [[external sort]], and the plan is from the time of tape reels.`,
        walk(
          'Fill the table=Read as much as fits, and sort it with any sort you like.|Write a stack=Put it back into the storeroom, in order. Then do the next part.|Lay out the fronts=Now take only the *front* of each stack to the table.|Merge=The smallest front goes to the result, and its stack sends the next one. The table never holds more than a few cards per stack.',
          (i) =>
            shape(
              [
                spans('Storeroom:0-8 8-16 16-24', 24, 'GB'),
                spans('Storeroom:0-8_in_order+ 8-16 16-24', 24, 'GB'),
                spans('Storeroom:0-1* 1-8+ 8-9* 9-16+ 16-17* 17-24+', 24, 'GB'),
                spans('Result:0-15_in_order= 15-24~', 24, 'GB'),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The table grows by itself',
        `How large can a file be for two trips? On the first one, you make stacks as large as the table. On the second, you can merge as many stacks as fit on the table side by side.

So the size of the table counts *twice*. In practice, you don’t fetch single cards, but a whole handful at a time. With 16 GB of memory and handfuls of 4 MB, that’s 4,000 stacks of 16 GB each: 64 *terabytes*, in two trips.`,
        formula('16 GB:one stack|×|4,000:stacks|=|64 TB:in two trips'),
      ),
    ],
    [
      page(
        'Why handfuls?',
        `To get a card from a disk, the disk first has to find it. After that, the next ones are nearly free. So never fetch one alone.`,
        race(
          'One card at a time:1000|A handful of 1,000:2',
          'minutes',
          'The same cards get read. But one way, the disk searches for each of them, and the other way only once per handful.',
        ),
      ),
      page(
        'Who does this every night?',
        `You don’t have to write this yourself. But it helps to know that it’s happening, and why it takes so long.`,
        tiles(
          ':database: A database=It should sort more rows than fit into its memory. So it writes stacks to the disk.|:hash: The terminal=The `sort` command can handle huge files. Look into the folder for temporary files while it runs.|:server: Hundreds of computers=Each of them sorts one stack. Then all of them merge.',
        ),
      ),
    ],
  ),
  3045: lesson(
    [
      page(
        'One word, and a lot behind it',
        `You write \`sorted(names)\`, and it’s done. What happens in there? By now, you know every single part of it.

First, it looks for pieces that are in order already, and turns around those that go backward. Short pieces get filled up with insertion sort, which is unbeatable for a few cards. Then the pieces get merged, neighbors first. And if one pile keeps winning, it stops going step by step, and starts to jump.`,
        story(
          'Look for runs=Use the order that’s there|Slide=Insertion sort for short pieces|Merge=Two neighbors of about the same size|Jump=Galloping search, when one side keeps winning',
        ),
      ),
      page(
        'Every part has its reason',
        `None of these tricks is new to you. But each of them is there for a certain kind of list.`,
        choose('in order already|in order, new ones at the end|completely mixed|very short', [
          'For a list that’s {}, looking for runs is enough: n − 1 comparisons, and nothing moves.',
          'For a list that’s {}, there’s one huge run and a tiny one. The merge starts to jump and skips thousands of cards at a time.',
          'For a list that’s {}, it’s simply a good merge sort. The rest hardly costs anything.',
          'For a list that’s {}, insertion sort does everything. No splitting, no extra table.',
        ]),
      ),
    ],
    [
      page(
        'The sentence that wasn’t true',
        `In 2015, a group of researchers wanted to *prove* that this sort always works. They wrote down the sentence that should stay true about the waiting runs. And they got stuck. The sentence wasn’t true.

For thirteen years, on billions of devices, there had been a bug in it. With a certain list, Java’s version crashed. Python’s version got a fix as well. Nobody had found it by testing. Somebody found it by asking: what exactly stays true here?`,
        shape(
          row('120* 80* 25* 20* 30*', '', { from: false }),
          'Runs that wait to be merged. The rule: each one is larger than the next two together. With these five, the repair after a merge missed a spot',
        ),
      ),
    ],
    [
      page(
        'Which sort is in your language?',
        `They all came to similar answers. What’s different is what they care about most. For some, it’s the order of equal entries. For others, it’s memory.`,
        flip(
          'Keeps ties in order=Python, and Java for objects, and JavaScript since 2019. They merge runs, because a table with several columns should stay sorted by the old one.',
          'Saves memory=C++ `sort`, and Java for plain numbers. They’re built on quicksort with a guard. Two equal numbers look the same anyway, so nobody cares which one is first.',
          shape([
            row('Ana/2 Ben/2 Ines/2', '', { from: false }),
            row('Ana/2= Ben/2= Ines/2=', '', { from: false }),
          ]),
          shape([row('2 2 2', '', { from: false }), row('2= 2= 2=', '', { from: false })]),
        ),
      ),
      page(
        'Which one do I take?',
        `Nearly always the one that’s built in. But now you know when it pays to think about it for a minute.`,
        table(
          'Your list|What to do\nAnything, up to millions|The built-in sort\nFew possible values|Count them\nWhole numbers, a huge amount|Radix sort\nYou need only one place|Quickselect\nLarger than memory|External sort, or a database',
        ),
      ),
    ],
  ),
}
