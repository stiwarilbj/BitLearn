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
  lengths,
  lesson,
  page,
  parts,
  race,
  table,
  tiles,
  waffle,
  walk,
} from '../../read/model.ts'
import { bars, cards, cells, row, shape, spans, tree } from '../../structures/draw.ts'
import { big } from '../kit.ts'

const say = (n: number) => n.toLocaleString('en-US')
const mark = (list: (number | string)[], tone: (i: number) => string) =>
  list.map((v, i) => v + tone(i)).join(' ')
const scripts = [30, 11, 23, 4, 20]
const hours = (speed: number) => scripts.reduce((h, p) => h + Math.ceil(p / speed), 0)

export default {
  2999: lesson(
    [
      page(
        'The shoebox',
        `A shoebox full of old photos stands under the stage. Somewhere in there is the one with the first rabbit. Nobody has ever sorted them, so there’s no smart place to begin.

You take out one photo after the other until you’ve found it. This is called [[linear search]], and in a mess, there’s nothing better.`,
        shape(
          row('poster- parade- Ines- rabbit/found* boat ? ? ?', '0:start', { from: false }),
          'Four looks. It could just as well have been the last one',
        ),
      ),
      page(
        'It depends on the place',
        `The number of looks is the place of the photo, and that’s all there is to it. Unless it isn’t in the box.`,
        dial(
          'Place',
          '1|2|*5|9|12|13',
          (n) =>
            n === 13
              ? 'And if it’s in place {}? There are only 12 photos. So after **12** looks, you know that it isn’t here.'
              : `If it’s in place {}, you need **${n}** ${n === 1 ? 'look' : 'looks'}. ${n === 12 ? 'You could only be less lucky if it weren’t there.' : ''}`,
          (n) =>
            shape(
              row(
                mark(
                  Array.from({ length: 12 }, (_, i) => (i + 1 === n ? '★' : i + 1 < n ? '✓' : '·')),
                  (i) => (i + 1 === n ? '*' : i + 1 < n ? '-' : ''),
                ),
                '',
                { from: 1, wide: 12 },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'When plain is best',
        `“That can’t be a real algorithm,” says Timo. It is, and it runs in every program you know. Three good reasons to leave it as it is:`,
        labels(
          'stack',
          ':list: The list is short=With 20 items, anything clever takes longer to start than this takes to finish.|:x: It’s in no order=Then every other search would be wrong.|:hash: You only look once=Sorting first would already be more work than looking.',
        ),
      ),
    ],
    [
      page(
        'Sort first, or just look?',
        `A thousand photos. Looking takes about 500 steps each time. Sorting takes about 10,000 steps, but only once, and after that, a search takes 10.`,
        dial(
          'Searches',
          '1|5|*20|100|1000',
          (n) => {
            const plain = 500 * n,
              sorted = 10000 + 10 * n
            return `For {} ${n === 1 ? 'search' : 'searches'}, just looking costs ${say(plain)} steps, and sorting first costs ${say(sorted)}. ${
              plain < sorted
                ? n < 20
                  ? '**Just look.**'
                  : '**Just look**, but it’s close.'
                : n < 30
                  ? '**Nearly the same**, and from the next one on, sorting wins.'
                  : '**Sort first**, without a doubt.'
            }`
          },
          (n) => columns(`Just look:${500 * n}|Sort first:${10000 + 10 * n}`, '', ''),
        ),
      ),
      page(
        'Put it there yourself',
        `Each round asks two things: is this the card, and is the deck over? Here’s an old trick that saves the second question. Put the wanted card *behind* the deck before you begin.

Now you’ll always find it, so the loop doesn’t have to check for the end. Only after that, you look whether it was the real one. Such a helper is called a [[sentinel]].`,
        code(
          `cards.append(wanted)  # a guard
i = 0
while cards[i] != wanted:
    i += 1
cards.pop()
found = i < len(cards)`,
          [0, 2],
          'One question per round instead of two',
        ),
      ),
    ],
  ),
  3000: lesson(
    [
      page(
        'The phone book from 1974',
        `Backstage, there’s a phone book with 800 pages. Ask anybody to find “Marlow” in it, and they won’t start on page 1. They’ll open it in the middle.

L? Then it’s further back, and the whole front half doesn’t matter anymore. Open the rest in the middle again. Nobody has to learn that. It’s called [[binary search]].`,
        shape(
          spans(
            'Look 1:0-800|Look 2:400-800|Look 3:400-600*|Look 4:400-500*|Look 5:450-500*',
            800,
            'pages',
          ),
          'What’s left of the book after each look',
        ),
      ),
      page(
        'Two fingers',
        `Put your left finger on the first card and your right finger on the last one. Look into the middle, and move *one* of them.`,
        walk(
          'Looking for the 30=It could be anywhere. The card in the middle is the 21.|Too low=So it isn’t the 21, and nothing before it. The left finger jumps to the card after it.|Too high=The middle is 52 now. The right finger jumps to the card before it.|Found=The middle of two cards is the first one. It’s the 30, after three looks at nine cards.',
          (i) => {
            const all = [3, 8, 12, 17, 21, 30, 44, 52, 60],
              [low, mid, high] = [
                [0, 4, 8],
                [5, -1, 8],
                [5, 7, 8],
                [5, 5, 6],
              ][i]
            return shape(
              cards(
                mark(all, (k) => (k === mid ? (i === 3 ? '=' : '*') : k < low || k > high ? '-' : '')),
                i === 3 ? '5:left 6:right' : `${low}:left ${high}:right`,
              ),
            )
          },
        ),
      ),
    ],
    [
      page(
        'Why nothing gets lost',
        `There’s a sentence that stays true the whole time: *if the card is in the deck, it’s between the two fingers*. Each move only throws away cards that can’t be it.

And each look halves what’s left. So a million cards take 20 looks, and a billion take 30.`,
        lengths(
          'One after the other, on average:500000|Two fingers:20',
          'looks',
          'For a million cards. The second bar is there, it’s just very short.',
        ),
      ),
    ],
    [
      page(
        'What it needs from you',
        `The two fingers are quick because they trust you. They rely on two things: the list is in order, and you can jump anywhere in it at once.`,
        choose('a sorted list|a messy list|a chain|a list that changes all the time', [
          'With {}, everything’s fine. About log n looks.',
          'With {}, you throw away the half that the card is in. There’s no error message, only a wrong “not found.”',
          'With {}, where each item only knows the next one, you have to walk to the middle first. That takes longer than looking.',
          'With {}, you’d have to keep it in order after each change. Then a search tree is the better home for it.',
        ]),
      ),
      page(
        'You’ve used it today',
        `Binary search hides in tools that don’t look like a phone book at all. What they have in common: something’s in order, and it’s long.`,
        tiles(
          ':database: Databases=An index is a sorted list of keys. Finding one row among a billion takes a handful of looks.|:bug: Which change broke it?=With 1,000 versions of a program, test the one in the middle. Ten tests find the culprit.|:clock: Videos=Jump to minute 42, and the player searches its sorted list of times.|:letters: Python=`bisect` finds the place, so you don’t have to write it yourself.',
        ),
      ),
    ],
  ),
  3001: lesson(
    [
      page(
        'Nine out of ten got it wrong',
        `In the 1980s, Jon Bentley asked professional programmers to write this search, and gave them a couple of hours. About nine out of ten made a mistake.

It isn’t the idea that’s hard. It’s the ends: is it \`<\` or \`<=\`, is it the middle or the card after it? Being off by exactly one is so common that it has a name: [[off-by-one error]].`,
        waffle('With a mistake:90|Correct:10'),
      ),
      page(
        'Four places for a mistake',
        `The whole search is a handful of lines. Each one of these has its own way of going wrong, and only some decks will show it.`,
        parts(
          'stack',
          'high starts at n − 1=The last card is number n − 1, because counting starts at 0. With n, you’d look at a card that isn’t there.|as long as low is at most high=If both fingers are on the same card, that card still has to be looked at. With “below high,” you’d forget it.|low moves to middle + 1=You’ve seen the middle. Leave it out, or you may end up in the same place forever.|high moves to middle − 1=The same on the other side. One of them alone isn’t enough.',
        ),
      ),
    ],
    [
      page(
        'Decide once what the fingers mean',
        `You don’t have to learn the signs by heart. Decide what the fingers *mean*, and the signs follow from that.

Here, they point at the first and the last card that’s still possible. So the range is empty once low is *past* high, and only then are you done. In the next lesson, high will mean something else, and then the signs change with it.`,
        cheat(
          'Before you trust your loop',
          'What does high mean?: The last card, or the place behind it. Never a bit of both|Does it shrink?: In every round, even with two cards left|What about tiny decks?: Try 0, 1 and 2 cards|Who’s at the edge?: Look for the first card, the last one, and one that isn’t there',
        ),
      ),
    ],
    [
      page(
        'Stuck with two cards',
        `Somebody has written \`low = middle\` instead of \`middle + 1\`. With seven cards, it goes well for a while. Then two are left.`,
        walk(
          'Two cards are left=Low is on the 30, high is on the 44. We’re looking for the 44.|The middle=Rounded down, the middle of 5 and 6 is 5. So it’s the 30, and that’s too low.|Move low=Low goes to the middle. It was there already.|And again=The middle is the 30. Too low. Low goes to the middle. The fan gets louder.',
          (i) => shape(cards(`3- 8- 12- 17- 21- 30${i === 1 || i === 3 ? '*' : ''} 44`, '5:low 6:high')),
        ),
      ),
      page(
        'The mistake that waited nine years',
        `Java’s own binary search was considered correct for years. In 2006, somebody had an array with more than a billion items, and it crashed.

The reason is this innocent line. If low and high are both huge, their sum doesn’t fit into the number anymore and turns negative. With the second line, that can’t happen. Python’s numbers grow by themselves, so it’s fine there.`,
        code(
          `int middle = (low + high) / 2;         // too large!

int middle = low + (high - low) / 2;   // safe`,
          [0],
          'Both lines mean the same thing, as long as the numbers are small',
        ),
      ),
    ],
  ),
  3002: lesson(
    [
      page(
        'Four sevens, and one wish',
        `“The first seven, please.” Timo’s two fingers find a seven after two looks. But it’s the third one. So Timo walks back card by card until there’s no seven anymore.

With four sevens, who cares? With a million sevens in a row, that walk would be half a million steps, and all the cleverness would be gone.`,
        shape(
          cards('2 3 4 4 5 7! 7 7* 7 9 9 10', '7:found 5:wanted', { from: false }),
          'It is a seven. It just isn’t the right one',
        ),
      ),
      page(
        'Ask a different question',
        `The trick is to stop asking “is this it?”. Ask each card on which *side* it belongs, and let the search run until the sides meet.`,
        flip(
          'Is this it?=The search stops at the first seven that it comes across. Which one that is depends on the deck, and on luck.',
          'Left or right?=Everything below 7 is “left,” all others are “right.” The search doesn’t stop at a seven. It goes on until it has found the border, and the first seven is right behind it.',
          shape(cards('2 3 4 4 5 7 7 7* 7 9 9 10', '', { from: false })),
          shape(cards('2= 3= 4= 4= 5= 7! 7! 7! 7! 9! 9! 10!', '5:border', { from: false })),
        ),
      ),
    ],
    [
      page(
        'Green, green, green, red',
        `Put any yes-or-no question to a sorted deck, such as “are you below 7?”. First they all say yes. At some point, one says no, and from there on, all of them do.

There’s exactly one border, and it always exists. Maybe it’s in front of the first card, or behind the last one. That’s why this kind of search has no special cases. A question like that is called [[monotonic]].`,
        shape(
          cells('yes= yes= yes= yes= yes= no! no! no! no!', '2 3 4 4 5 7 7 7 9'),
          '“Are you below 7?” One border, and never a second one',
        ),
      ),
    ],
    [
      page(
        'Where would it go?',
        `The border is useful even if the card isn’t in the deck. It’s the place where the card *would* have to go to keep everything in order.`,
        dial(
          'Card',
          '1|4|6|*7|8|11',
          (n) => {
            const all = [2, 3, 4, 4, 5, 7, 7, 7, 7, 9, 9, 10],
              at = all.filter((v) => v < n).length,
              there = all.filter((v) => v === n).length
            return `The border for {} is behind **${at}** cards. ${
              there
                ? `The card after it is a ${n}, so that’s the first of ${there}.`
                : at === 0
                  ? 'It would be the new first card.'
                  : at === all.length
                    ? 'It would be the new last card.'
                    : `The card after it is a ${all[at]}, so there’s no ${n}. But now you know where it belongs.`
            }`
          },
          (n) => {
            const all = [2, 3, 4, 4, 5, 7, 7, 7, 7, 9, 9, 10],
              at = all.filter((v) => v < n).length
            return shape(
              cards(
                mark([...all, '_'], (i) => (i < at ? '=' : '')).replace(/_=?$/, '_'),
                `${at}:border`,
                {
                  from: false,
                },
              ),
            )
          },
        ),
      ),
      page(
        'Two borders and a subtraction',
        `One border is “below 7,” the other one is “up to 7.” Between them are all the sevens. Most languages have both on board, under slightly different names.

So “how many orders came in between nine and ten?” takes two searches and a minus sign, however many orders there are.`,
        table(
          'Question|Python|C++\nthe first 7|bisect_left|lower_bound\nbehind the last 7|bisect_right|upper_bound\nhow many 7s|right − left|upper − lower\nis there a 7?|look at the card there|look at the card there',
        ),
      ),
    ],
  ),
  3003: lesson(
    [
      page(
        'Five scripts by tonight',
        `Timo has to read five scripts with 30, 11, 23, 4 and 20 pages, and there are six hours left. In each hour, only one script gets read. If it’s finished early, the rest of the hour is a break.

What’s the slowest reading speed that will do? There’s no formula for it. But if somebody *names* a speed, you can check it in a minute.`,
        shape(
          bars('10:11! 15:8! 20:7! 23:6=', 6, 11),
          'Hours needed, for 10, 15, 20 and 23 pages an hour. The line is six hours',
        ),
      ),
      page(
        'Check one speed',
        `For each script, divide its pages by the speed and round up. Then add up the hours. Six is the most that Timo can spend.`,
        dial(
          'Pages per hour',
          '10|15|20|*22|23|30',
          (n) =>
            `With {} pages an hour, it’s ${scripts.map((p) => Math.ceil(p / n)).join(' + ')} = **${hours(n)}** hours. ${
              hours(n) > 6
                ? 'Too slow, and every slower speed is too slow as well.'
                : n === 23
                  ? 'That works, and 22 doesn’t. So this is the answer.'
                  : 'That works. Maybe a bit less would do, too.'
            }`,
          (n) =>
            shape(
              bars(scripts.map((p, i) => `script_${i + 1}:${Math.ceil(p / n)}`).join(' '), undefined, 4),
            ),
        ),
      ),
    ],
    [
      page(
        'The same border again',
        `Write down all the speeds, and below each one, whether it’s enough. No, no, no, … yes, yes, yes. It’s the green and red row from the last lesson, and you’re looking for the border.

So use two fingers. Not in a list of cards this time, but in a list of *possible answers*. Nobody has to write that list down.`,
        shape(
          cells('no! no! no! yes= yes= yes= yes=', '20 21 22 23 24 25 26'),
          'Is this speed enough for six hours?',
        ),
      ),
    ],
    [
      page(
        'Is more always better?',
        `The whole trick depends on one thing: once it’s enough, more has to be enough, too. Check that before you begin.`,
        choose('reading speed|the size of the van|the sugar in the cake|the number of seats', [
          'For {}, yes. If you read faster, you’ll never be done later.',
          'For {}, yes. What fits into a small one also fits into a larger one.',
          'For {}, no. Too little is bad, and too much is bad as well. There are two borders, so this search would get lost.',
          'For {}, yes. If 96 are enough for everybody, 100 are, too.',
        ]),
      ),
      page(
        'How to recognize it',
        `The question never mentions searching. It sounds like a calculation, and you find yourself looking for a formula that doesn’t exist. Here’s what gives it away.`,
        cheat(
          'Search for the answer',
          'The words: The smallest one that’s enough. The largest one that still works|The check: Easy, if somebody names a number|The ends: One that’s surely too small, one that’s surely enough|The cost: One check for each halving, so about 30 for a billion possible answers',
        ),
      ),
    ],
  ),
  3004: lesson(
    [
      page(
        'Lost above the trees',
        `Ines and Pia are on a hike, and the fog comes in. They can see about one step ahead. They’d like to stand on a peak for the photo, and any peak will do.

Do they have to walk along the whole ridge? They don’t know the heights, and there’s no order in them. It looks like a case for the slow way.`,
        shape(
          bars('1:0 2:0 3:0 4:0 5:45* 6:60* 7:0 8:0 9:0 10:0', undefined, 90),
          'All they can see: it goes up from place 5 to place 6',
        ),
      ),
      page(
        'Follow the slope',
        `Two neighboring places are enough to decide where to go. Watch what they can be sure of, although they never see the whole ridge.`,
        walk(
          'In the middle=Place 6 is higher than place 5. So it goes up to the right.|Then it’s on the right=Either it goes up all the way to the end, and the end is a peak. Or it turns somewhere, and there’s the peak.|In the middle of the rest=Place 8 is lower than place 7. Now it goes up to the left.|One place is left=Place 7 is higher than 6, and higher than 8. Time for the photo.',
          (i) => {
            const h = [20, 35, 15, 30, 45, 60, 80, 50, 70, 40],
              seen = [
                [4, 5],
                [4, 5],
                [4, 5, 6, 7],
                [4, 5, 6, 7],
              ][i],
              [low, high] = [
                [0, 9],
                [5, 9],
                [5, 6],
                [6, 6],
              ][i]
            return shape(
              bars(
                h
                  .map(
                    (v, k) =>
                      `${k + 1}:${seen.includes(k) ? v : 0}${k >= low && k <= high ? (i === 3 ? '=' : '*') : ''}`,
                  )
                  .join(' '),
                undefined,
                90,
              ),
            )
          },
        ),
      ),
    ],
    [
      page(
        'Halving without any order',
        `Until now, halving needed a sorted list. Here, the numbers are a complete mess, and it works anyway.

The reason is another sentence that stays true: *between low and high, there’s at least one peak*. You don’t throw away a half because there’s no peak in it. There might be one. You throw it away because you know that the *other* half has one.`,
        shape(
          [
            row('20 35 15 30 45 60 80 50 70 40', '4:here', { from: false }),
            row('_- _- _- _- _- 60* 80* 50* 70* 40*', '', { from: false }),
          ],
          'Place 2 is a peak, too. They’ll never know, and they don’t need to',
        ),
      ),
    ],
    [
      page(
        '“A” peak or “the” peak?',
        `One small word in the question, and the work changes completely. So listen closely to the question before you begin.`,
        flip(
          'Any peak=One comparison per round, and half of the ridge is gone. A million places take 20 rounds.',
          'The highest peak=If you leave out a single place, it could be the one. So there’s no way around looking at all million.',
          columns('Places:1000000|Looks:20', '', ''),
          columns('Places:1000000|Looks:1000000', '', ''),
        ),
      ),
      page(
        'Peaks that aren’t mountains',
        `A place where every small step makes things worse is called a [[local maximum]]. It might be the best one of all. It might also be a hill next to a mountain, and from up there, you couldn’t tell.

Many programs look for exactly that, because it’s cheap and often good enough.`,
        tiles(
          ':star: Prices=If a dollar more and a dollar less both bring in less money, leave the price as it is.|:brain: Neural networks=Training takes small steps downhill, and stops in a valley. Nobody promises that it’s the deepest one.|:bell: The radio dial=Turn until it only gets worse in both directions.|:camera: Focus=A camera moves the lens until the picture is sharper than right before and right after.',
        ),
      ),
    ],
  ),
  3005: lesson(
    [
      page(
        'The lost glove',
        `On the way home, Pia notices that a glove is missing. Was it just now, or an hour ago? Starting at the theater would be silly. The glove is probably close.

So Pia goes back one step and looks. Then two steps, four, eight, sixteen. Too far? Then it has to be somewhere in the last stretch.`,
        shape(
          spans('Strides:0-1 1-2 2-4 4-8 8-16 16-32*|Glove:21-22=', 32, 'steps'),
          'Six looks to find the right stretch. Now search only in the yellow part',
        ),
      ),
      page(
        'Three ways to place 1,000',
        `The list has a million entries, and the one you want is in place 1,000. That’s near the front, but you don’t know it.`,
        race(
          'Double, then halve:17|Halve it all:20|One by one:1000',
          'looks',
          'The closer it is, the clearer the win. If the entry were in place 30, doubling would take about 10 looks, and halving the whole list would still take about 20.',
        ),
      ),
    ],
    [
      page(
        'Out and back',
        `How many looks does it take to find place *p*? Doubling gets you there in log p strides. The last stretch is about as long as p, so halving it takes log p again.

Together, that’s 2 · log p. The length of the list isn’t in there at all. That’s handy when you don’t know the length, or when there isn’t one. It’s called [[galloping]], or exponential search.`,
        formula('log p:strides out|+|log p:halvings back|=|2 · log p:looks'),
      ),
    ],
    [
      page(
        'People do it differently',
        `If you’re looking for “Adams” in a phone book, you don’t open it in the middle. You *estimate*. That works if the names are spread out evenly.`,
        choose(
          'Adams|Hopper|Marlow|Young',
          [
            'For {}, you’d open it at about 1%. Right near the cover.',
            'For {}, about 38% is a good guess.',
            'For {}, go a little past the middle, to about 55%.',
            'For {}, try 98%. Nobody would start in the middle.',
          ],
          (i) => {
            const at = [1, 38, 55, 98][i]
            return shape(
              spans(`Book:0-100|Open at:${Math.max(0, at - 2)}-${Math.min(100, at + 2)}*`, 100, '%'),
            )
          },
        ),
      ),
      page(
        'An estimate can go wrong',
        `Searching with an estimate is called [[interpolation search]]. Instead of the middle, it calculates where the card ought to be. Whether that’s brilliant or terrible depends on the numbers.`,
        compare(
          ':ruler: Evenly spread=Ticket numbers, dates, random codes. A million entries take about five looks.',
          ':mountain: A few giants=City sizes, prices, incomes. The estimate is off every time, and in the worst case, you go one by one.',
          shape(bars('1:10 2:20 3:31 4:39 5:50 6:61 7:70', undefined, 75)),
          shape(bars('1:1 2:2 3:3 4:4 5:6 6:9 7:72', undefined, 75)),
        ),
      ),
    ],
  ),
  3006: lesson(
    [
      page(
        'Is it alive?',
        `“I’m thinking of something, and you may ask twenty questions. I’ll only say yes or no.” Children play this on long car rides, and the good ones never ask “is it a zebra?” at the beginning.

They ask whether it’s alive. With each question, they try to get rid of about half of the world.`,
        shape(
          tree('(8_things (4 (2 1 1) (2 1 1)) (4* (2 1 1) (2* 1 1*)))', '', { calls: true }),
          'Three questions, each with yes or no, lead to eight different ends',
        ),
      ),
      page(
        'What the answers can carry',
        `Three answers could be yes-yes-no or no-yes-no. Each row like that leads to *one* guess. So there can’t be more different guesses than different rows.`,
        dial(
          'Questions',
          '3|5|*10|19|20',
          (n) =>
            `{} questions have **${say(2 ** n)}** possible rows of answers. ${
              n < 19
                ? `So they can tell apart ${say(2 ** n)} cards, and not a single one more.`
                : n === 19
                  ? 'For a million cards, that’s too few. Two of them would share a row, and you couldn’t tell which one it is.'
                  : 'A million cards fit in there, just barely.'
            }`,
          (n) => columns(`Rows of answers:${2 ** n}|A million cards:1000000`, '', ''),
        ),
      ),
    ],
    [
      page(
        'A proof about all algorithms',
        `So far, you’ve asked how good *one* algorithm is. This is something else. It’s about every algorithm that anybody will ever think of.

Whatever it asks, and in whatever order: n cards need n different rows of answers. With k questions, there are only 2ᵏ. So k has to be at least log n. A limit like this is called a [[lower bound]]. Binary search reaches it, so you can stop looking for something better.`,
        branch('Is it above 4?{no~Above 2?{no~1 or 2;yes~3 or 4};yes~Above 6?{no~5 or 6;yes~7 or 8}}'),
      ),
    ],
    [
      page(
        'Which search would you take?',
        `There’s still no single best search. The limit holds for *comparisons*, in a list about which you know nothing but its order.`,
        choose(
          'in a mess|in order|in order, and likely near the front|evenly spread|behind a yes-or-no check',
          [
            'If the cards are {}, look at one after the other. Everything else would be wrong.',
            'If they’re {}, put down two fingers. Twenty looks for a million.',
            'If they’re {}, take longer and longer strides first.',
            'If the numbers are {}, estimate the place. You know more than their order, so you may beat the limit.',
            'If the answer is {}, search through the possible answers. There doesn’t have to be a list at all.',
          ],
        ),
      ),
      page(
        'The unit on one page',
        `Each of these has its own sentence that stays true. If you forget the code, remember the sentence. The code comes back by itself.`,
        table(
          'Search|Stays true|Looks\none by one|it isn’t among those I’ve seen|n\ntwo fingers|if it’s here, it’s between them|log n\nborder|left is all yes, right is all no|log n\npeak|there’s a peak between them|log n\nlong strides|it isn’t before the last stride|2 · log p',
        ),
      ),
    ],
  ),
}
