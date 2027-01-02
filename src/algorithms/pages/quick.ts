import {
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  formula,
  labels,
  lesson,
  note,
  page,
  race,
  tiles,
  walk,
} from '../../read/model.ts'
import { bars, cards, curve, row, shape, spans, tree } from '../../structures/draw.ts'

const say = (n: number) => Math.round(n).toLocaleString('en-US')
// Comparisons of a quick sort with random choices, on average
const usual = (n: number) => {
  let h = 0
  for (let i = 1; i <= Math.min(n, 1e6); i++) h += 1 / i
  return 2 * (n + 1) * h - 4 * n
}
const wanted = (n: number) => Math.round(usual(n))

export default {
  3031: lesson(
    [
      page(
        'Pull one card and point',
        `Timo has 52 cards to sort and no patience. So Timo pulls one out, lays it on the table, and points. “All smaller ones to the left of this. All larger ones to the right.”

After a minute, nothing’s sorted. And still, two important things have happened. The card on the table is where it belongs, for good. And no card on the left will ever have to meet a card on the right again. The card in the middle is called the [[pivot]].`,
        shape(
          cards('2* 4* 1* 3* 5= 8+ 7+ 6+ 9+', '', { from: false }),
          'The sides are still a mess. But the 5 is home, and nobody has to cross it anymore',
        ),
      ),
      page(
        'An edge that moves',
        `You don’t need a second table for it. One marker is enough: everything in front of the *edge* is smaller than the pivot.`,
        walk(
          'The start=The 4 in the back decides. Nothing is in front of the edge yet.|7=Larger than 4. It stays, and the edge stays.|2=Smaller. It swaps with the card at the edge, and the edge moves on.|1=Smaller again. The same swap.|The end=The pivot swaps with the card at the edge. Done: 2 and 1, then 4, then 7.',
          (i) =>
            shape(
              cards(
                ['7 2 1 4*', '7! 2 1 4*', '2+ 7! 1 4*', '2+ 1+ 7! 4*', '2+ 1+ 4= 7!'][i],
                `${[0, 0, 1, 2, 2][i]}:edge`,
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'In six lines',
        `This step is called [[partitioning|partition]]. It walks through the cards exactly once, so it’s n steps, and there’s no luck in it.

What keeps it honest is one sentence. Before every round of the loop, all cards in front of \`edge\` are smaller than the pivot, and all cards from there to \`i\` aren’t. You know this kind of sentence. It’s an invariant.`,
        code(
          'edge = 0\nfor i in range(len(cards) - 1):\n    if cards[i] < pivot:\n        swap(cards, i, edge)\n        edge += 1\nswap(cards, edge, -1)',
          [2, 3, 4],
          'Only a smaller card moves the edge',
        ),
      ),
    ],
    [
      page(
        'Which card is good?',
        `The step always costs the same. What you get for it depends on the card you picked. Here are three of them.`,
        choose(
          'the 5|the 2|the 9',
          [
            'With {}, you get two sides with four cards each. Both are much less work than what you had.',
            'With {}, one card goes left, and seven go right. That’s not wrong, but it hasn’t helped much.',
            'With {}, eight cards go left and none goes right. You’ve put away a single card, and that’s all.',
          ],
          (i) =>
            shape(
              cards(
                [
                  '2* 4* 1* 3* 5= 8+ 7+ 6+ 9+',
                  '1* 2= 9+ 4+ 7+ 8+ 5+ 3+ 6+',
                  '7* 2* 6* 4* 1* 8* 5* 3* 9=',
                ][i],
                '',
                { from: false },
              ),
            ),
        ),
      ),
      page(
        'The same step, other jobs',
        `Splitting by one yes-or-no question is useful without any sorting. It needs no extra space, and it’s done after one walk.`,
        tiles(
          ':mail: Unread first=Move all unread messages to the front of the list.|:trash: Throw away=Move everything you want to keep to the front, then cut off the rest.|:filter: Above the line=All measurements over the limit on one side, and the others can wait.',
        ),
      ),
    ],
  ),
  3032: lesson(
    [
      page(
        'Then the left, then the right',
        `One card is home. What about the others? Do the same thing with the left side. Pull a card, point, split. Then do it with the right side. And with their sides.

That’s all. Tony Hoare thought of it in 1959, as a student in Moscow, because a computer should look up words in a dictionary. It’s called [[quicksort]], and that’s no exaggeration.`,
        shape(
          tree('(4= (2* 1 3) (6* 5 7))'),
          'Every card is the pivot once. 4 splits everything, 2 and 6 split the sides',
        ),
      ),
      page(
        'The other way around',
        `You know another sort that works with two parts. The two are opposites. Compare when each of them does its work.`,
        flip(
          'Merge sort=Cutting is free, because it goes right through the middle. The work is in putting the halves back together.',
          'Quicksort=The work is in the cutting. Putting it back together is free: left, pivot, right. They’re all in place already.',
          shape([
            cards('5* 2* 7* 1+ 8+ 3+', '', { from: false }),
            cards('2* 5* 7* 1+ 3+ 8+', '', { from: false }),
            cards('1= 2= 3= 5= 7= 8=', '', { from: false }),
          ]),
          shape([
            cards('5 2 7 1 8 3', '', { from: false }),
            cards('2* 1* 3* 5= 7+ 8+', '', { from: false }),
            cards('1= 2= 3= 5= 7= 8=', '', { from: false }),
          ]),
        ),
      ),
    ],
    [
      page(
        'Who meets whom?',
        `Two cards get compared only if one of them is the pivot while both are in the same pile. Once they’ve been split up, they’ll never meet.

So the 1 and the 9 hardly ever get compared. Almost any pivot in between will separate them. The 4 and the 5 always do, because nothing lies between them that could. This thought leads to the number of comparisons: on average, it’s about 1.39 · n · log n.`,
        shape(
          cards('1* 2 3 4= 5= 6 7 8 9*', '', { from: false }),
          'Two green neighbors always meet. The yellow ones only if one of them is the very first pivot',
        ),
      ),
    ],
    [
      page(
        'How quick is it?',
        `Good splits, bad splits, and something in between: that’s a usual day. This is how many comparisons come out of it.`,
        dial(
          'Cards',
          '10|*1000|1000000',
          (n) =>
            `For {} cards, it’s about **${say(usual(n))}** comparisons. With perfect splits, it would be ${say(n * Math.log2(n) - 1.5 * n)}. Every pair once would be ${say((n * (n - 1)) / 2)}.`,
          (n) => columns(`Perfect:${Math.round(n * Math.log2(n) - 1.5 * n)}|Usual:${wanted(n)}`, '', ''),
        ),
      ),
      page(
        'So why do people like it?',
        `It needs more comparisons than merge sort. But each step is tiny: compare, maybe swap, move on. So in practice, it’s often faster.`,
        compare(
          ':zap: Good=No second table. It walks through memory from one end to the other, and that’s what computers are fastest at.',
          ':eye: Not so good=Equal cards can change their order, because swaps jump far. And there are decks on which it’s terribly slow.',
        ),
      ),
    ],
  ),
  3033: lesson(
    [
      page(
        'One card per floor',
        `Somebody hands Timo a deck, and Timo always takes the first card as the pivot. It’s the 1. Nothing is smaller, so everything goes to the right. Next pile, first card: the 2. Again, everything to the right.

The deck was in order all along. And that’s exactly why it’s the worst one. Each split costs the whole walk, and only a single card gets home.`,
        shape(
          spans(
            'Floor 1:0-1_1= 1-8*|Floor 2:1-2_2= 2-8*|Floor 3:2-3_3= 3-8*|Floor 4:3-4_4= 4-8*|Floor 5:4-5_5= 5-8*',
            8,
            'cards',
          ),
          'The building gets as high as the deck is long',
        ),
      ),
      page(
        'What an unlucky day costs',
        `The sum is n + (n − 1) + (n − 2) and so on. You’ve seen it before, and you know where it leads.`,
        dial(
          'Cards',
          '10|100|*10000|1000000',
          (n) =>
            `An unlucky day with {} cards takes ${say((n * (n - 1)) / 2)} comparisons. A usual one takes ${say(usual(n))}. That’s **${say((n * (n - 1)) / 2 / usual(n))} times** as much${
              n === 10
                ? ', so nobody would notice.'
                : n === 100
                  ? '.'
                  : n === 10000
                    ? ', the difference between an instant and a coffee break.'
                    : ', the difference between a second and half a day.'
            }`,
          (n) => columns(`Usual:${wanted(n)}|Unlucky:${(n * (n - 1)) / 2}`, '', ''),
        ),
      ),
    ],
    [
      page(
        'The most likely mess is no mess',
        `You might think that a deck in order is a rare accident. But in the real world, it’s one of the most common things there is.

Lists come out of a database in order. Somebody sorts twice by mistake. New entries get added at the end of a list that was fine. An early sort that always took the first item was fast in every test with random numbers, and then it met real data.`,
        shape(
          [
            row('3 8 12 17 21 30 44', '', { from: false, name: 'Fresh from a database' }),
            row('3 8 12 17 30 44 21+', '', { from: false, name: 'A new entry at the end' }),
            row('44 30 21 17 12 8 3', '', { from: false, name: 'Sorted the other way last time' }),
          ],
          'Three everyday lists. For a careless quicksort, each of them is a trap',
        ),
      ),
    ],
    [
      page(
        'Take a better one?',
        `The card in the middle is a good start: a sorted deck becomes the easiest one. But is every problem solved with that?`,
        choose('the first card|the middle card|the middle one of three', [
          'With {}, sorted and backward decks are terrible. And those are common.',
          'With {}, sorted decks are perfect. A bad deck still exists, but it looks so odd that it hardly ever happens by accident.',
          'With {}, you look at the first, the last and the center card, and take the one in between. The splits get better on average, too. But still, somebody could build a bad deck.',
        ]),
      ),
      page(
        'Somebody could build one',
        `In 1999, Douglas McIlroy wrote a small program that plays against a sort. It answers the comparisons, but decides only while it’s asked which card is which, and always in the worst possible way.

Nearly every quicksort with a fixed rule fell for it. So a website that sorts what strangers send shouldn’t rely on luck. What can you do? Make sure nobody knows your rule. Or have a plan B. Both come next.`,
        branch(
          'Who chooses the order of the data?{you do~A fixed rule is fine;strangers do~You need more than luck}',
        ),
      ),
    ],
  ),
  3034: lesson(
    [
      page(
        'As if nobody had touched it',
        `What is a good shuffle? Not one that looks wild. A good shuffle makes every possible order *equally likely*, and the one that’s perfectly sorted is as likely as any other.

With 52 cards, there are more orders than atoms on earth. If you shuffle well, you’re probably holding an order that no human being has ever held. So how do you write a program that does it, without a favorite?`,
        formula('52:first|×|51:next|×|…|=|8 · 10⁶⁷:orders'),
      ),
      page(
        'Like drawing from a hat',
        `Put all names into a hat and draw one after the other. Nobody doubts that this is fair. Now do it in the same list, without a hat.`,
        walk(
          'Place 1=Draw any of the four cards: it’s the D. It swaps with the card in place 1.|Place 2=Three cards are left. Draw one of *those*: the B, which swaps with itself.|Place 3=Two are left. It’s the A.|Done=The last card has no choice. Each of the 24 orders has the same chance: one in 4 · 3 · 2 · 1.',
          (i) =>
            shape(
              cards(['D= B C A', 'D= B= C A', 'D= B= A= C', 'D= B= A= C='][i], i < 3 ? `${i}:now` : '', {
                from: false,
              }),
              [
                'B, C and A are still in the hat',
                'C and A are still in the hat',
                'Only the C is left',
                'The hat is empty',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The mistake that looks even better',
        `Ronald Fisher and Frank Yates described it in 1938, for pen and paper. Today, it’s the [[Fisher–Yates shuffle]], and it’s three lines long.

And there’s a wrong version that looks *more* random: swap every card with *any* place, even the finished ones. For three cards, that makes 3 · 3 · 3 = 27 paths. They end in 6 orders. 27 things can’t be split evenly among 6, so some orders must come up more often.`,
        shape(
          bars('AKQ:4 AQK:5* KAQ:5* KQA:5* QAK:4 QKA:4', 4.5),
          'How many of the 27 paths end in each order. Each one should have 4.5',
        ),
      ),
    ],
    [
      page(
        'Does it matter?',
        `For a party game, nobody would notice. But a card game for money, or a drawing for school places, is a different thing. How far off is it?`,
        choose('3|4|10|52', [
          'With {} cards, some orders come up 25% more often than others. You can see that after a few hundred shuffles.',
          'With {} cards, the most frequent order comes up almost twice as often as the rarest one. Somebody who knows it can use it.',
          'With {} cards, the card at the end is still likelier in some places than in others. No single shuffle looks suspicious.',
          'With {} cards, nobody could ever count all orders. But each card still has its favorite places, and a program can find them in minutes.',
        ]),
      ),
      page(
        'Two more traps',
        `Even the right three lines can’t help if what’s around them is wrong. These two have happened in real life.`,
        labels(
          'stack',
          ':bolt: Where the luck comes from=In 1999, a poker site started its random numbers with the clock. With a few cards, others could work out the rest.|:swap: Sorting with a coin=Giving a sort a random answer for each comparison doesn’t shuffle. Cards tend to stay close to where they started.',
        ),
      ),
    ],
  ),
  3035: lesson(
    [
      page(
        'Don’t have a plan',
        `There’s a way to get rid of the worst deck. You don’t choose better. You choose *at random*.

Any card can become the pivot, and you don’t know which one until it happens. So nobody else knows either. Whoever wants to annoy you with a bad deck would have to guess the dice. The deck doesn’t decide about good and bad days anymore, only luck does. And luck has no memory.`,
        shape(
          [
            bars('1st:1 2nd:0 3rd:0 4th:0 5th:0 6th:0'),
            bars('1st:1* 2nd:1* 3rd:1* 4th:1* 5th:1* 6th:1*'),
          ],
          'Always the first card, or each with the same chance',
        ),
      ),
      page(
        'Half of all cards are good',
        `How lucky do you have to be? Call a pivot good if at least a quarter of the cards lands on each side.`,
        flip(
          'The good ones=Everything from the second and the third quarter. That’s half of all cards. So every other time, you get a good split, like heads on a coin.',
          'The bad ones=The outer quarters. They cost you one walk, and don’t help much. But they can’t do any harm beyond that.',
          shape(row('1 2 3 4* 5* 6* 7* 8* 9* 10 11 12', '', { from: false })),
          shape(row('1! 2! 3! 4 5 6 7 8 9 10! 11! 12!', '', { from: false })),
        ),
      ),
    ],
    [
      page(
        'How likely is a really bad day?',
        `It’s still possible. The dice could pick the smallest card every single time. With a thousand cards, that’s less likely than winning the lottery two hundred times in a row.

And it isn’t only the extremes that disappear. Each split adds its own bit of luck, and with hundreds of them, good and bad even out. So the results gather close around the average, which is about 1.39 · n · log n, *for every deck*.`,
        shape(
          bars('500:2 550:20 600:48* 650:52* 700:30 750:14 800:5 850:2', undefined, 60),
          'The same deck with 100 cards, sorted again and again: how often it took how many looks',
        ),
      ),
    ],
    [
      page(
        'Two kinds of random',
        `There are two ways to use dice, and they make very different promises. So find out which one you’re dealing with.`,
        choose(
          'sorts with a random pivot|asks a thousand random voters|tries random keys to open a lock',
          [
            'A program that {} is always right in the end. Only the time depends on luck. That’s called a *Las Vegas* algorithm.',
            'A program that {} is done on time, whatever the country. But its answer is only *probably* close. That’s a *Monte Carlo* algorithm.',
            'A program that {} never opens the wrong lock. It just can’t tell you when it’ll be done. So it’s Las Vegas again.',
          ],
        ),
      ),
      page(
        'Fixed rule against dice',
        `The same hundred cards, in order. On the left, a rule that everybody knows. On the right, a rule that nobody can know.

You pay a little for it: the dice take time. But it turns “fast, unless somebody wants it to be slow” into “fast, whatever you bring.” That’s often worth more than being a bit faster on average.`,
        columns('First card:4950|Random card:648', 'looks', ''),
      ),
    ],
  ),
  3036: lesson(
    [
      page(
        'Fifty guests, three kinds of tickets',
        `Sort all guests by ticket: stalls, circle, balcony. There are 50 guests, but only three different values. That should be easy, shouldn’t it?

For plain quicksort, it’s a disaster. A guest with “circle” is the pivot and goes home. All the others with “circle” go to one side, together. One of them is the next pivot, and only that one goes home. It’s the bad deck again, just in disguise.`,
        shape(
          spans(
            'Floor 1:0-1= 1-8_2_2_2_2_2_2_2*|Floor 2:1-2= 2-8_2_2_2_2_2_2*|Floor 3:2-3= 3-8_2_2_2_2_2*|Floor 4:3-4= 4-8_2_2_2_2*',
            8,
            'cards',
          ),
          'Eight cards that are all the same, and each floor puts only one of them away',
        ),
      ),
      page(
        'A third pile',
        `The way out is a place in the middle. Smaller, equal, larger. Move through the list with three markers, and every card looks at the pivot only once.`,
        walk(
          'A small one=The 1 swaps to the front. Both left markers move on.|An equal one=The 2 stays where it is. Only the walker moves on.|A large one=The 3 swaps with the card at the right marker. That marker moves in. The walker *doesn’t move*, because nobody has looked at the new card yet.|Walker meets marker=Everything has been looked at. All of the 2s are home, in one go.',
          (i) =>
            shape(
              cards(
                ['1* 2= 3 2 1 3', '1* 2= 2= 3 1 3', '1* 2= 2= 1 3! 3!', '1* 1* 2= 2= 3! 3!'][i],
                ['0:here', '2:here', '3:here', ''][i],
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The flag problem',
        `Edsger Dijkstra liked to give this to students: a row of red, white and blue pebbles, in any order. Sort them with swaps, in one walk, without counting. It became the [[Dutch national flag problem]].

For a sort, it changes everything about equal cards. They used to be the worst case. Now, they’re a present: the fewer different values, the *faster* it gets. With three kinds of tickets, it’s done after three splits at most.`,
        shape(
          row('1! 1! 1! 2 2 ? ? ? 3* 3*', '3:low 5:here 7:high', { from: false }),
          'Four zones: small, equal, not looked at yet, large',
        ),
      ),
    ],
    [
      page(
        'Fewer values, less work',
        `Here’s a list with a million entries. The only thing that changes here is how many *different* values there are.`,
        choose(
          '2|200|a million',
          [
            'With {} different values, such as yes and no, one or two walks are enough. Two million looks.',
            'With {} different values, such as countries, it’s about 1.39 · log 200, so around eleven looks per entry.',
            'With {} different values, there’s nothing to gain. It’s as fast as before, about 25 looks per entry.',
          ],
          (i) =>
            columns(
              `Looks per entry:${[2, 11, 25][i]}|With two piles:${['250000', '2500', '25'][i]}`,
              '',
              '',
            ),
        ),
      ),
      page(
        'Where it shows up',
        `Real lists are full of equal values. Before you sort something, ask how many different ones there can be. Often, it’s surprisingly few.`,
        tiles(
          ':flag: Countries=About 200 different values in a list of a million customers.|:check: Status=Open, paid, sent. Three values, and that’s it.|:calendar: Birthdays=Only 366 possible days, whoever is in the list.',
        ),
      ),
    ],
  ),
  3037: lesson(
    [
      page(
        'You only want one of them',
        `Who came in fifth out of 800 runners? What’s the middle income in a town? You need *one* place in the order. You don’t care about the others.

You could sort all of them and then look. But watch what a single split tells you. The pivot lands in place 8 of 15. You want place 5. So it has to be on the left, and the whole right side can go to sleep.`,
        shape(
          cards('3* 6* 1* 5* 7* 2* 4* 8= 9~ 14~ 11~ 13~ 15~ 10~ 12~', '4:wanted', { from: false }),
          'The gray ones are out. Nobody will ever sort them',
        ),
      ),
      page(
        'Half, and half, and half',
        `Sorting has to look at both sides. Here, you only go on with one. The picture shows how much is left to look at.`,
        walk(
          'First split=All n cards, once.|Second split=Only one side. On a good day, that’s half.|Third split=A quarter is left.|And so on=n + n/2 + n/4 + n/8 … never gets past **2n**. Each step is so much smaller that they hardly count anymore.',
          (i) =>
            shape(
              spans(
                [
                  'All:0-64*',
                  'All:0-64~|Then:0-32*',
                  'All:0-64~|Then:0-32~|Then:16-32*',
                  'All:0-64~|Then:0-32~|Then:16-32~|Then:16-24*',
                ][i],
                64,
                'cards',
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'From n log n down to n',
        `This is [[quickselect]], by Tony Hoare as well. On average, it takes about three and a half looks per card, if you want the middle one, and fewer for places near the ends.

Compare that with sorting: for a million cards, it’s three million looks instead of 25 million. And remember why. It isn’t because of a better split. It’s because you were willing *not to know* about the rest.`,
        columns('One place:3400000|Sort all:25000000', 'looks', ''),
      ),
    ],
    [
      page(
        'Count what you leave behind',
        `There’s one trap. If you go to the right, the fifth card of all isn’t the fifth one over there.`,
        flip(
          'Go to the left=Nothing changes. The fifth smallest card is also the fifth smallest on the left side.',
          'Go to the right=Three smaller cards and the pivot stay behind. So the seventh of all is the **third** on the right: 7 − 4 = 3.',
          shape(cards('3* 1* 5* 2* 4* 6= 8~ 9~ 7~', '4:fifth', { from: false })),
          shape(cards('3~ 1~ 2~ 4= 6* 9* 7* 5* 8*', '6:seventh', { from: false })),
        ),
      ),
      page(
        'Which middle do you mean?',
        `Sorting is the wrong tool for many questions. Before you call it, ask what you really need to know. Often, it’s less.`,
        cheat(
          'What do you need?',
          'The smallest: One walk, n − 1 looks|The ten largest: A small heap with ten places|One place, or the median: Quickselect, about 3n looks|All of them in order: Now sort|The same question often: Sort once, then look it up',
        ),
      ),
    ],
  ),
  3038: lesson(
    [
      page(
        'Can you force good luck?',
        `Dice make bad days rare. But rare isn’t never. Is there a way to *promise* a good pivot, without luck and without sorting first?

In 1973, five people found one. Put the cards into groups of five. Find the middle of each group, which is easy with five cards. Now take the middle of all those middles. It can’t be a bad pivot, no matter who made the deck.`,
        shape(
          [
            cards('1 4 7* 12 15', '', { from: false }),
            cards('2 6 8* 11 14', '', { from: false }),
            cards('3 5 9* 10 13', '', { from: false }),
          ],
          'Three groups, each in order. The middles are 7, 8 and 9, and the middle of those is the 8',
        ),
      ),
      page(
        'Why it can’t be bad',
        `Look at the picture once more, and count what *has to be* smaller than the 8. You don’t have to know all of the cards for it.`,
        walk(
          'Half of the groups=The groups with a smaller middle, here the one with the 7.|And their small side=In those groups, the middle and the two in front of it are smaller than the 8: 1, 4 and 7.|The same above=In the groups with a larger middle, three cards are larger: 9, 10 and 13.|So=With many groups, about 3 out of 10 cards are smaller for certain, and 3 out of 10 are larger. Each split takes away at least 30%.',
          (i) =>
            shape([
              cards(['1 4 7* 12 15', '1* 4* 7* 12 15', '1* 4* 7* 12 15', '1* 4* 7* 12 15'][i], '', {
                from: false,
              }),
              cards(['2 6 8= 11 14', '2* 6* 8= 11 14', '2* 6* 8= 11! 14!', '2* 6* 8= 11! 14!'][i], '', {
                from: false,
              }),
              cards(['3 5 9 10 13', '3 5 9 10 13', '3 5 9! 10! 13!', '3 5 9! 10! 13!'][i], '', {
                from: false,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'Beautiful, and rarely used',
        `The [[median of medians]] finds any place in the order in n steps, guaranteed. For a long time, nobody thought that was possible.

In practice, all those groups cost so much that dice are faster nearly every time. So you won’t meet it often. But it changed what people believe: you don’t have to sort to find the middle, *not even on the worst day*.`,
        shape(
          curve(
            {
              'sort first': (n) => (n * Math.log2(n + 1)) / 8,
              'middle of middles': (n) => n * 1.1,
              dice: (n) => n * 0.34,
            },
            [0, 1000],
            'cards',
            'work',
          ),
          'Both straight lines win in the end. But one starts out much lower',
        ),
      ),
    ],
    [
      page(
        'Or just have a plan B',
        `This is what real sorts do. They start with quicksort and keep count of the floors. If it’s going too deep, they give up and switch to a sort that’s never bad.`,
        race(
          'Usual day, no guard:28|Bad day, with guard:45|Bad day, no guard:900',
          'units of work',
          'The guard costs nearly nothing on a good day. On a bad one, it’s the difference between a bit late and never.',
        ),
      ),
      page(
        'The sort in many languages',
        `David Musser called it [[introsort]] in 1997, because it watches itself. The sorts of C++ and of .NET work like this, with one more helper for small piles.

It’s a good lesson beyond sorting. Take the fast way that’s nearly always fine. Notice early when it isn’t. And keep a slower, safe way ready.`,
        note(
          'Three sorts in one',
          'Large pile: quicksort|Too many floors: heapsort|Under about 16 cards: insertion sort',
        ),
      ),
    ],
  ),
}
