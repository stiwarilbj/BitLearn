import {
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
  page,
  table,
  talk,
  tiles,
  walk,
} from '../../read/model.ts'
import { levels, row, shape, tree } from '../draw.ts'

const log = (n: number) => Math.log2(n)

export default {
  2917: lesson(
    [
      page(
        'The same order, another shape',
        `Look at these two trees. The same five things are in both. And if you read them from left to right, you get the same order. Both are correct. But in the first one, the right side is too long.

So there must be a way to get from one to the other without losing the order. There is, and it’s tiny. It’s called a [[rotation]].`,
        compare(
          'Before=Three floors below 20, and only one on its left.',
          'After=40 is at the top now. Everything’s a bit more even.',
          shape(tree('(20* 10 (40* 30 50))')),
          shape(tree('(40* (20* 10 30) 50)')),
        ),
      ),
      page(
        'The middle one changes sides',
        `40 goes up, and 20 goes down to its left. 10 stays with 20, and 50 stays with 40. Nobody has to think about those two.

But what about 30? It used to hang on the left of 40, and that’s where 20 is now. Luckily, 20 has just lost its right side. And 30 is larger than 20 and smaller than 40, so it fits there perfectly.`,
        shape(tree('(40 (20 10 30*) 50)', '30:used_to_hang_on_40')),
      ),
    ],
    [
      page(
        'Three strings',
        `Here’s the turn in slow motion. The order of the knots matters, like it did with the chains: hold on first, and then let go.`,
        walk(
          'Before=20 is at the top, and it’s getting too long on the right.|30 moves over=20 takes the middle branch from 40.|20 goes down=40 takes 20 as its left child.|Tell the one above=Whoever pointed at 20 has to point at 40 now.',
          (i) =>
            shape(
              tree(
                [
                  '(20 10 (40 30 50))',
                  '(20 10 (40 30* 50))',
                  '(40* (20 10 30) 50)',
                  '(above* _ (40 (20 10 30) 50))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'And back again',
        `You can turn in both directions. A turn to the left lifts the right child. A turn to the right lifts the left child. One undoes the other, and however often you do it, the order from left to right stays the same.

So you can turn a tree into any shape you like. You’ll do exactly that in a moment.`,
        flip(
          'Turn right=20 comes up, and 40 goes down to the right.',
          'Turn left=40 comes up, and 20 goes down to the left.',
          shape(tree('(20= 10 (40 30 50))')),
          shape(tree('(40= (20 10 30) 50)')),
        ),
      ),
    ],
    [
      page(
        'Small, but powerful',
        `A turn changes three strings. It doesn’t matter whether five or five million things hang below them. Nobody there notices anything.

All trees in this unit straighten themselves up, and nearly all of them use nothing but this. They only disagree about one question: *when* do I turn?`,
        code(
          'def turn_left(top):\n    up = top.right\n    top.right = up.left   # the middle\n    up.left = top\n    return up',
          [2, 3],
        ),
      ),
    ],
  ),
  2918: lesson(
    [
      page(
        'A strict rule',
        `In 1962, two mathematicians from Moscow had an idea. At *every* node, the two sides may differ by one floor at most. If it’s two, something has to be done right away.

Their names were Adelson-Velsky and Landis, so it’s called an [[AVL tree|avl tree]]. Each node remembers how high it is, and then the question “do I lean too much?” is a single subtraction.`,
        shape(
          tree('(40/0 (20/+1 10/0 _) (60/−1 _ 70/0))'),
          'Floors on the left minus floors on the right',
        ),
      ),
      page(
        'Is that flat enough?',
        `One floor of difference everywhere: couldn’t that add up? Let’s be mean and build the *thinnest* tree that’s still allowed. Each side as high as it must be, and with as few nodes as possible.

With seven floors, you still need at least 33 nodes. And it grows quickly from there. So a tree with a million things can’t have more than 28 floors.`,
        columns('1:1|2:2|3:4|4:7|5:12|6:20|7:33', '', 'The fewest nodes for this many floors'),
      ),
    ],
    [
      page(
        'Plant, and walk back up',
        `A new leaf changes the height of everybody above it, and of nobody else. So walk back up the same way that you came down. At each node, look at both sides. The first one that leans too far gets a turn, and then you’re done.`,
        walk(
          'Plant 50=It’s a leaf below 40.|At 40=0 on the left, 1 on the right. Fine.|At 30=0 on the left, 2 on the right. Too much!|Turn=40 comes up, and everything’s even again.',
          (i) =>
            shape(
              tree(
                [
                  '(20 10 (30 _ (40 _ 50+)))',
                  '(20 10 (30 _ (40* _ 50+)))',
                  '(20 10 (30! _ (40 _ 50+)))',
                  '(20 10 (40= 30 50))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'The worst that can happen',
        `How much higher can such a tree be than a perfect one? Not even one and a half times. That’s a *promise*. No order of arrival, however unlucky or mean, can make it worse.`,
        dial(
          'Things',
          '100|10000|*1000000|1000000000',
          (n) =>
            `With {} things, a perfect tree has **${Math.ceil(log(n + 1))}** floors, and this one **${Math.floor(1.4405 * log(n + 2) - 0.3277)}** at most.`,
          (n) =>
            columns(
              `Perfect:${Math.ceil(log(n + 1))}|At worst:${Math.floor(1.4405 * log(n + 2) - 0.3277)}|No rule:${Math.min(n, 60)}`,
              '',
              'Floors. The right one goes on far above the edge',
            ),
        ),
      ),
    ],
    [
      page(
        'Strict has its price',
        `The stricter the rule, the flatter the tree, and the quicker you find things. But you also have to turn more often when something comes or goes. When you take something out, it can even be several turns, one after the other on the way up.

If you mostly *look things up*, strict is good. If a lot comes and goes, you might prefer somebody more relaxed. That one’s coming up.`,
        labels(
          'stack',
          'Find=Very quick. The tree is almost perfect.|Put in=One turn at most, or a double one.|Take out=Sometimes several turns on the way up.|Memory=Each node remembers its height.',
        ),
      ),
    ],
  ),
  2919: lesson(
    [
      page(
        'A line or a zigzag',
        `When a tree gets crooked, look at the last two steps on the long side. Left and left again? Or right and right? Then the three nodes stand in a straight line, and one turn repairs it.

But if it’s left and then *right*, they form a zigzag. And then, something strange happens with the turn that you know.`,
        compare(
          'A straight line=One turn at the top, and 20 is in the middle.',
          'A zigzag=The same three numbers. But one turn won’t do it.',
          shape(tree('(10* _ (20* _ 30*))')),
          shape(tree('(10* _ (30* 20* _))')),
        ),
      ),
    ],
    [
      page(
        'You only get the mirror image',
        `Turn the top of the zigzag to the left. 30 comes up, 10 goes down. And 20, the middle branch, changes from 30 to 10. Now you have a zigzag to the other side, and it’s just as high as before.

You could go on like this all day. The problem is that the *middle* number is at the bottom, and it always gets passed on.`,
        flip(
          'Before=Right, and then left. Three floors.',
          'After one turn=Left, and then right. Still three floors.',
          shape(tree('(10 _ (30 20* _))')),
          shape(tree('(30 (10 _ 20*) _)')),
        ),
      ),
      page(
        'First the lower one, then the upper one',
        `So don’t start at the top. Turn the *lower* one first. That doesn’t make the tree any flatter, but it turns the zigzag into a straight line. And for a straight line, you already know what to do.`,
        walk(
          'A zigzag=10, then 30, then 20.|Turn the lower one=30 and 20 change places. Now it’s a straight line.|Turn the upper one=20 comes up between the two others. Done.',
          (i) => shape(tree(['(10 _ (30* 20* _))', '(10* _ (20* _ 30))', '(20= 10 30)'][i])),
        ),
      ),
    ],
    [
      page(
        'The one in the middle goes to the top',
        `You don’t have to memorize the four cases. Here’s a better way. Take the three nodes and sort them in your head. Whichever is in the *middle* belongs at the top. The other two go to its left and its right.

It’s the same picture at the end, no matter how crooked it was before.`,
        shape([row('10 20* 30', '1:middle', { from: false }), tree('(20* 10 30)')]),
      ),
      page(
        'All four on one card',
        `If you ever have to write this, here it is. Two cases with one turn, and two with a small turn first. Left and right are mirror images, so you only have to understand half of it.`,
        table(
          'Long side|First|Then\nleft, left|nothing|turn right\nright, right|nothing|turn left\nleft, right|lower one left!!|turn right\nright, left|lower one right!!|turn left',
        ),
      ),
    ],
  ),
  2920: lesson(
    [
      page(
        'Four rules and two colors',
        `Here’s a more relaxed idea. Don’t measure any heights. Give each node a *color* and keep four rules.

It’s called a [[red-black tree]], and it’s from 1978. The rules look as if somebody had made them up on a long train ride. But each of them has a reason, and together they make sure that no side gets too long.`,
        labels(
          'stack',
          'Red or black=Each node has one of two colors.|The root is black=Just to have a fixed start.|No red below red=Two in a row aren’t allowed.|Equal black=Every way down has the same number of black nodes.',
        ),
      ),
      page(
        'Why this works',
        `The last rule says: every way from the root to the bottom has, let’s say, two black nodes. The *shortest* one can’t be shorter than that. It’s two blacks and nothing else.

And the longest? You may slip in reds, but never two in a row. So at most one after each black: four. The longest way is never more than twice as long as the shortest. That’s the whole secret.`,
        shape(tree('(40^b (20^b _ _) (60^r 50^b (80^b _ 90^r)))', '20:2_black 90:2_black,_2_red')),
      ),
    ],
    [
      page(
        'Every newcomer is red',
        `Why red? A new black node would break the last rule on the spot, because its way would have one black more than all others. A red one only causes trouble if the one above is red, too.

Then look at the *uncle*, the one on the other side.`,
        choose(
          'the one above is black|the uncle is red|the uncle is black',
          [
            'If {}, you’re finished. Nothing is broken.',
            'If {}, paint both parents black and the one above them red. Then check again two floors higher.',
            'If {}, one or two turns and two cans of paint repair it, and you’re finished.',
          ],
          (i) =>
            shape(
              tree(
                ['(40^b (20^b 10^r _) 60^b)', '(40^b (20^r 10^r _) 60^r)', '(40^b (20^r 10^r _) 60^b)'][
                  i
                ],
                ['10:new', '10:new 60:red_uncle', '10:new 60:black_uncle'][i],
              ),
            ),
        ),
      ),
      page(
        'Paint is cheaper than turning',
        `That’s why this tree is so popular. Most of the time, you only have to change a color. When something’s taken out, it needs three turns at most, however high the tree is.

It’s a little higher than the strict one. So which of the two do you take? It depends on what you do more often.`,
        flip(
          'Strict=28 floors at most. Good if you mostly look things up.',
          'Relaxed=39 floors at most, but it rarely turns. Good if a lot comes and goes.',
          columns('Floors at worst:28|Turns to take one out:14', '', 'For a million things'),
          columns('Floors at worst:39|Turns to take one out:3', '', 'For a million things'),
        ),
      ),
    ],
    [
      page(
        'You’ve used one without knowing',
        `When you write \`TreeMap\` in Java or \`std::map\` in C++, there’s almost certainly one of these behind it. In the heart of Linux, one decides which program may calculate next.

In interviews, hardly anybody wants you to write one from memory. They want you to know what it *promises*: everything in order, and never more than a few dozen steps.`,
        tiles(
          ':box: Java=TreeMap and TreeSet.|:letters: C++=std::map and std::set.|:database: Linux=Whose turn is it on the processor?|:clock: Timers=Which alarm goes off next?',
        ),
      ),
    ],
  ),
  2921: lesson(
    [
      page(
        'What if a node could hold two?',
        `Forget the colors for a moment. Imagine drawers instead. In each drawer, there’s room for one or two numbers. With one number, there are two ways on. With two numbers, there are *three*: smaller than both, in between, and larger than both.

It’s called a [[2-3 tree]]. And look at the leaves: all of them are on the same floor.`,
        shape(tree('(30_60 (10_20) (40) (70_80))', '30_60:three_ways')),
      ),
    ],
    [
      page(
        'Full? Then split',
        `A new number always goes into a drawer at the bottom. If there’s room, fine. If that makes three, the drawer *splits*. The smallest and the largest each get their own, and the one in the middle moves up into the drawer above.

And if that one’s full now? Then it splits, too.`,
        walk(
          '85 arrives=It belongs in the right drawer, with 70 and 80.|Too many=Three in one drawer. 80 is in the middle.|Split=80 moves up, and now *that* one has three.|Split again=60 moves up and becomes the new root. The tree has one more floor.',
          (i) =>
            shape(
              tree(
                [
                  '(30_60 (10_20) (40) (70_80*))',
                  '(30_60 (10_20) (40) (70_80_85!))',
                  '(30_60_80! (10_20) (40) (70) (85))',
                  '(60= (30 (10_20) (40)) (80 (70) (85)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'The same tree, in two outfits',
        `Now take a drawer with two numbers and pull it apart. The larger one becomes a black node, and the smaller one hangs below it, painted *red*. Red means: “I actually belong in the drawer above me.”

And suddenly, all those strange rules are obvious. No red below red? There were never three in a drawer. The same number of blacks everywhere? All drawers were on the same floor.`,
        flip(
          'As drawers=Two floors. Two of the drawers hold two numbers.',
          'In red and black=The same numbers. Each pair has become a black one and a red one.',
          shape(tree('(40 (10_20) (60_70))')),
          shape(tree('(40^b (20^b 10^r _) (70^b 60^r _))')),
        ),
      ),
    ],
    [
      page(
        'It grows at the top',
        `Every other tree so far has grown downward: new leaves at the bottom, and some ends got longer than others. This one only gets a new floor when the *root* splits. Then everybody sinks by one floor at the same time.

So it can’t get crooked. Nobody has to measure, turn or paint. It’s impossible from the start.`,
        shape(tree('(40= (20 (10) (30)) (60 (50) (70)))', '40:the_new_floor')),
      ),
      page(
        'Why stop at two?',
        `If two numbers in one drawer are good, how about a hundred? Then each drawer has 101 ways on, and for a million things, you need three floors.

In memory, that isn’t such a great advantage, because you have to search *inside* the drawer as well. But on a disk, every floor is a slow trip. In unit 15, you’ll build exactly that, and it’ll be the tree that all databases use.`,
        columns(
          '1 per drawer:20|2 per drawer:13|100 per drawer:3',
          '',
          'Floors for a million things, if all drawers are full',
        ),
      ),
    ],
  ),
  2922: lesson(
    [
      page(
        'No rules, just dice',
        `Remember: if things arrive in random order, a tree is usually fine. Only the sorted ones cause trouble. But you can’t choose the order in which they arrive.

So *pretend*. Each newcomer rolls the dice and keeps the number. Then make sure that the higher number is always on top. It’s called a [[treap]], because it’s a search tree from left to right and a heap from top to bottom.`,
        shape(
          tree('(30/95 (10/60 _ 20/31) (50/88 40/12 60/70))'),
          'The small numbers are the dice. The higher one is always above',
        ),
      ),
    ],
    [
      page(
        'Climb with turns',
        `Plant the newcomer where it belongs, at the bottom. Then compare dice numbers with the one above. Higher? Turn, and it moves up by one. Compare again. As soon as somebody above has a higher number, stop.

It’s less code than any other balanced tree. You don’t have to remember four cases, and there’s nothing to paint.`,
        walk(
          'Plant 40=It’s at the bottom, and it rolled a 90.|90 against 70=Higher than 50’s number. Turn.|90 against 80=Higher than 30’s number as well. Turn again.|At the top=Nobody’s above it. The order from left to right hasn’t changed.',
          (i) =>
            shape(
              tree(
                [
                  '(30/80 20/15 (50/70 40/90+ _))',
                  '(30/80 20/15 (50/70* 40/90+ _))',
                  '(30/80* 20/15 (40/90+ _ 50/70))',
                  '(40/90+ (30/80 20/15 _) 50/70)',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'How lucky do you have to be?',
        `Hardly at all. With random dice, a search takes about 1.4 times as many questions as in a perfect tree. Could it still go wrong? In theory. In the same way as you could throw heads a hundred times in a row.`,
        dial(
          'Things',
          '100|10000|*1000000|1000000000',
          (n) =>
            `With {} things, a question takes about **${Math.round(2 * Math.log(n) - 1.85)}** steps on average. In a perfect tree, it’s **${Math.round(log(n) - 1)}**.`,
          (n) =>
            columns(
              `Dice:${Math.round(2 * Math.log(n) - 1.85)}|Perfect:${Math.round(log(n) - 1)}`,
              '',
              'Steps on average',
            ),
        ),
      ),
    ],
    [
      page(
        'As if they’d come in another order',
        `Here’s why it works. The shape is *exactly* the one you’d get if everybody had been planted in the order of their dice numbers, highest first. And that order is random, whatever the real one was.

So Bram can plant a million sorted tags, one after the other. To the tree, it looks like a good shuffle.`,
        compare(
          'How they came=10, 20, 30, 40, 50',
          'How it looks to the tree=40, 20, 50, 10, 30',
          shape(row('10 20 30 40 50', '', { from: false })),
          shape(tree('(40 (20 10 30) 50)')),
        ),
      ),
      page(
        'Nobody can plan against dice',
        `Do you remember the names that somebody had picked to fill a single locker? The same attack works on a plain tree: just send everything in order.

Against dice, it doesn’t. Whoever wants to harm you would have to know what you’re going to roll. That’s why chance turns up in so many structures. It isn’t a makeshift. It’s protection.`,
        talk(
          'Visitor: I’ve sorted them all for you.|Bram: How kind. Everybody rolls the dice, please.|Visitor: And what’s that good for?|Bram: Nobody knows what’s coming, not even me. That’s what it’s good for.',
        ),
      ),
    ],
  ),
  2923: lesson(
    [
      page(
        'Everybody wants the same three things',
        `In the office, half of all questions are about keys, phones and umbrellas. The tree doesn’t care. If the umbrella happens to be at the bottom, you’ll walk down there fifty times a day.

What if the tree could learn? Whatever somebody asks for moves to the top. And what nobody wants sinks down by itself.`,
        columns('key:31|phone:24|umbrella:19|teddy:2|drum:1|kite:1', '%', 'What people ask for'),
      ),
      page(
        'Two floors at a time',
        `Simply lifting it step by step isn’t enough. In a long chain, you’d get one thing to the top, and the chain would stay a chain.

So look at *two* above you. If all three stand in a line, turn the upper one first, then yourself. If it’s a zigzag, turn yourself twice. It’s a tiny difference, and on the way up, the whole path gets about half as long. This is a [[splay tree]].`,
        compare(
          'Just lift it=1 is at the top, and the chain is as long as before.',
          'Two at a time=1 is at the top, and the rest is half as deep.',
          shape(tree('(1* _ (5 (4 (3 2 _) _) _))')),
          shape(tree('(1* _ (4 (2 _ 3) 5))')),
        ),
      ),
    ],
    [
      page(
        'The key is needed again',
        `Watch what happens to the *others*. They move down a little, but the recent ones stay close to the top. So the tree remembers who was popular lately, without writing down a single number.`,
        walk(
          'Use 10=It’s at the bottom. Three questions.|It moves up=10, 20 and 40 stood in a line. Now 10 is at the top.|Use 30=Three questions down.|It moves up, too=And 10 is right below it. Use 10 again, and it takes two.',
          (i) =>
            shape(
              tree(
                [
                  '(40 (20 10* 30) 60)',
                  '(10= _ (20 _ (40 30 60)))',
                  '(10 _ (20 _ (40 30* 60)))',
                  '(30= (10 _ 20) (40 _ 60))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Who profits from it?',
        `It depends on what people ask for. If they all have the same few favorites, nothing beats it. If everybody wants something else, all the moving is wasted. Compare it with a perfect tree that never changes.`,
        choose(
          'always the same few|one after the other|anything at random',
          [
            'If they ask for {}, it takes one or two questions instead of ten.',
            'If they ask for {}, it’s good, too. The next one is usually close by.',
            'If they ask for {}, it’s worse. All the turning was for nothing.',
          ],
          (i) =>
            columns(
              ['Learns:2|Perfect:9', 'Learns:5|Perfect:9', 'Learns:12|Perfect:9'][i],
              '',
              'Questions on average, roughly, with 1,000 things',
            ),
        ),
      ),
    ],
    [
      page(
        'A tree that changes when you look',
        `Something’s odd about this tree: *looking* changes it. If two people look at the same time, they both turn strings, and they’ll get in each other’s way. All other trees can be read by a thousand people at once.

And a single question can be slow. Only on average over many, it’s as good as a balanced tree. That’s been proven, by the way.`,
        table(
          '|Balanced|Splay\nOne question|always short|sometimes long!!\nMany questions|short|short\nFavorites|as slow as all|very quick\nMany readers|no problem|difficult!!',
        ),
      ),
    ],
  ),
  2924: lesson(
    [
      page(
        'Express trams',
        `A tram that stops everywhere takes forever. So the city has express lines: same route, but they only stop at every second station. And above those, there’s one that stops at every fourth.

Get on at the top. Ride until the next stop would be too far. Then change to the slower line, and ride on. That’s a [[skip list]]: a sorted chain with faster lanes above it.`,
        shape(levels('10:1 20:3 30:1 40:2 50:1 60:4 70:1 80:2 90:1', '3:60')),
      ),
      page(
        'Who gets an express stop?',
        `Every second, every fourth: that would be perfect. But when a new station opens in the middle, you’d have to renumber everything behind it. So toss a coin instead. Heads: this station also gets a stop one floor up. Toss again. Tails: that’s it.

On average, half of them are on the second floor, and a quarter on the third. That’s good enough.`,
        columns(
          'Ground floor:16|2nd floor:8|3rd floor:4|4th floor:2',
          '',
          'Stops on each floor, on average',
        ),
      ),
    ],
    [
      page(
        'To 70, please',
        `One ride, from the top to the bottom. The closer you get, the slower the line. And each time you look at a next stop that’s too far, you’ve learned something: it has to be before that.`,
        walk(
          'At the top=The first stop is 60. Not too far, so get on.|One floor down=From 60, the next express stop would be 80. Too far. Go down.|Ground floor=The next one is 70. That’s us. Three looks instead of seven.',
          (i) =>
            shape(
              levels(
                '10:1 20:2 30:1 40:2 50:1 60:3 70:1 80:2 90:1',
                ['2:60', '2:60 1:80', '2:60 1:80 0:70'][i],
              ),
            ),
        ),
      ),
      page(
        'How many floors, how many strings?',
        `Each additional floor halves the number of stops. So you need about as many floors as you can halve. And the strings? Half as many on each floor: all together, that’s twice as many as in a plain chain.`,
        dial(
          'Stations',
          '16|1000|*1000000|1000000000',
          (n) =>
            `For {} stations, about **${Math.round(log(n))}** floors are enough, and a ride takes around **${Math.round(2 * log(n))}** looks.`,
          (n) => columns(`Floors:${Math.round(log(n))}|Looks:${Math.round(2 * log(n))}`),
        ),
      ),
    ],
    [
      page(
        'Why not take a tree?',
        `It’s about as quick as a balanced tree. But nothing ever has to be turned. A new station only changes the strings right next to it. So several people can work on it at the same time, without locking the whole thing.

Redis keeps its rankings in one. Its author chose it because it’s simpler to write and to repair than a tree.`,
        compare(
          'A balanced tree=Always short. A change may turn strings further up.',
          'A skip list=Nearly always short. A change stays where it is.',
          shape(tree('(40* (20 10 30) 60)')),
          shape(levels('10:1 20:2 30+:1 40:3 50:1')),
        ),
      ),
    ],
  ),
  2925: lesson(
    [
      page(
        'A question with no answer so far',
        `A million wallets, sorted by value. Which one is in place 500,000, right in the middle? On a shelf, that’s one look. In a tree, you’d have to start at the smallest and count.

Unless every node knows *how many* are in its branch. One more number in each node. When something’s planted or taken out, you walk down that path anyway, and can change it on the way.`,
        shape(
          tree('(50/7 (30/3 20/1 40/1) (70/3 60/1 80/1))'),
          'Below each one: how many are in its branch, with itself',
        ),
      ),
    ],
    [
      page(
        'Who’s in place 5?',
        `At each node, ask: how many are on my left? If the place you’re looking for is among those, go left. If it’s exactly the next one, you’ve arrived. Otherwise, go right, and *subtract* everybody you’ve passed.`,
        walk(
          '50=Three on the left. So this is place 4. We need 5: go right, and look for 5 − 4 = 1.|70=One on the left. Place 1 must be there, so go left.|60=Nobody on the left, so this is place 1. Found: 60.',
          (i) =>
            shape(
              tree(
                [
                  '(50/7* (30/3 20/1 40/1) (70/3 60/1 80/1))',
                  '(50/7 (30/3- 20/1- 40/1-) (70/3* 60/1 80/1))',
                  '(50/7 (30/3- 20/1- 40/1-) (70/3 60/1= 80/1-))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'What else could a node know?',
        `The size is only one example. Each node can carry *anything* about its branch, as long as it can be calculated from its two children. Then you get answers about a million things without visiting them.`,
        choose(
          'how many|the sum|the largest',
          [
            'If each node knows {}, you can find the middle, or anybody’s rank.',
            'If each node knows {}, you can answer “how much are all of them below 60 euros worth?”',
            'If each node knows {}, you can skip every branch where nothing is large enough.',
          ],
          (i) => shape(tree(['(50/3 30/1 70/1)', '(50/150 30/30 70/70)', '(50/70 30/30 70/70)'][i])),
        ),
      ),
    ],
    [
      page(
        'And the other way around',
        `“I have 60 points. What’s my rank?” Walk down to 60. Each time you turn *right*, you leave somebody behind you: the node itself and its whole left branch. Add those up. At the end, add those on your own left, and one for yourself.

Games with millions of players do it this way. Nobody counts to three million to tell you that you’re number three million.`,
        formula('4:left behind at 50|+|0:on my left|+|1:me|=|5:my place'),
      ),
      page(
        'Which tree for which office?',
        `You’ve met six ways to keep a tree from tipping over. In most programs, you’ll simply use what your language offers. But now you know what’s behind it, and which questions to ask.`,
        cheat(
          'Trees that straighten up',
          'AVL: strict and flat, for a lot of reading|Red-black: relaxed, the usual choice|2-3 and wider: can’t get crooked, good for disks|Treap: dice and a few lines of code|Splay: learns favorites, but reading changes it|Skip list: a chain with fast lanes, good for many hands',
        ),
      ),
    ],
  ),
}
