import {
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  lines,
  page,
  parts,
  race,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { chain, row, shape, tree } from '../draw.ts'

export default {
  2909: lesson(
    [
      page(
        'When one string isn’t enough',
        `In a chain, each piece knows *one* other. What if it knows two? Or ten? Then the chain begins to branch, and it becomes a [[tree]].

At the top is the one that nobody points at. It’s called the root, and computer scientists draw it at the top, as if they’d never been outside. At the bottom are the leaves, which point at nobody.`,
        shape(tree('(root (left leaf leaf_2) (right _ leaf_3))', 'root:start_here')),
      ),
      page(
        'You’ve used one today',
        `Folders are a tree. So is a page on the web: in the page is a list, in the list an entry, and in the entry a word. A company with its bosses is one, and so is a family, if you only look at the children.

Whenever something is *inside* something else, or *below* it, there’s a tree.`,
        shape(tree('(office (found hats keys) (reports may june))')),
      ),
    ],
    [
      page(
        'Depth and height',
        `Two words that people like to mix up. The *depth* of a node is how far it is from the root. The *height* is how far it is from there down to the lowest leaf. So you measure depth from above, and height from below.

The height of the whole tree is what we care about. It’s the longest walk that anybody can ever have.`,
        choose(
          'the root|k|the leaf z',
          [
            'For {}, the depth is 0 and the height is 3.',
            'For {}, the depth is 1 and the height is 2.',
            'For {}, the depth is 3 and the height is 0.',
          ],
          (i) =>
            shape(
              tree(
                [
                  '(m* (d a g) (t k_ (x w z)))',
                  '(m (d a g) (k* r (x w z)))',
                  '(m (d a g) (k r (x w z*)))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Two at each fork, and it grows like crazy',
        `One root, two below it, then four, then eight. Each floor has room for twice as many as the one above. So you don’t need many floors.

Read it the other way around, and it’s even more astonishing. A million things, and nobody is more than twenty steps from the root.`,
        dial(
          'Floors',
          '3|5|10|*20|30',
          (n) =>
            `A tree with {} floors has room for **${(2 ** n - 1).toLocaleString('en-US')}** things.`,
          (n) =>
            columns(
              `The lowest floor:${2 ** (n - 1)}|All floors above it:${2 ** (n - 1) - 1}`,
              '',
              'Half of everybody lives on the lowest floor',
            ),
        ),
      ),
    ],
    [
      page(
        'A tree contains trees',
        `Cut off any branch, and what you’re holding is a complete tree again, with its own root. This is the most useful sentence about trees there is.

It means that you only have to think about *one* fork. “How many are in this tree? One, plus those on the left, plus those on the right.” And who counts the left ones? The same sentence.`,
        code(
          'def count(node):\n    if node is None:\n        return 0\n    left = count(node.left)\n    right = count(node.right)\n    return 1 + left + right',
          [3, 4],
        ),
      ),
    ],
  ),
  2910: lesson(
    [
      page(
        'Everybody once, but in which order?',
        `A shelf has one natural order: from left to right. A tree doesn’t. You’re standing at a fork and have three things to do: look at the one who’s here, visit everybody on the left, and visit everybody on the right.

Each order of these three gives you another list. And each list is good for something else.`,
        table(
          'At each fork|Order|Called\nme, left, right|40 20 60|preorder\nleft, me, right|20 40 60|inorder\nleft, right, me|20 60 40|postorder',
        ),
      ),
    ],
    [
      page(
        'Me before you',
        `If you look at yourself *first*, everyone appears before those who hang on them. Like the table of contents of a book: the chapter, then its sections, then the next chapter. That’s right for copying or printing a tree.

If you look at yourself *last*, all your children are done already. “How large is this folder?” You can only answer that when you know how large the ones inside are.`,
        flip(
          'Me first=office, found, hats, keys, reports. It reads like a table of contents.',
          'Me last=hats, keys, found, reports, office. Every folder can add up what’s inside.',
          shape(tree('(office/1st (found/2nd hats/3rd keys/4th) reports/5th)')),
          shape(tree('(office/5th (found/3rd hats/1st keys/2nd) reports/4th)')),
        ),
      ),
      page(
        'Me in the middle',
        `And if you look at yourself *between* left and right? In most trees, that’s nothing special. But in the trees of the next lesson, everything smaller is on the left, and everything larger is on the right.

So this walk gives you all the numbers *in order*, without sorting anything. Imagine the tree were squashed flat from above.`,
        walk(
          'Go left=At 40, first the left side. At 20, first the left side.|10=Nobody’s further to the left. Write down 10.|20=The left side of 20 is done. Now it’s 20’s turn, and then 30.|40=The whole left side is done. So 40.|50 60 70=And the same again on the right. Sorted!',
          (i) =>
            shape(
              tree(
                [
                  '(40* (20* 10 30) (60 50 70))',
                  '(40 (20 10* 30) (60 50 70))',
                  '(40 (20= 10= 30=) (60 50 70))',
                  '(40= (20= 10= 30=) (60 50 70))',
                  '(40= (20= 10= 30=) (60= 50= 70=))',
                ][i],
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'The line does it',
        `There’s a fourth way. First the root, then everybody on the first floor, then everybody on the second. You can’t do this with the trick from before, because two neighbors on one floor don’t know each other.

You need a *line*. Take somebody from the front, and put their children at the end. That’s all. If you use a pile, you get “me first” again.`,
        shape([
          tree('(40= (20= 10 30) (60* 50 70))'),
          row('60* 10 30', '0:next 3:50_and_70', { name: 'the line', from: false }),
        ]),
      ),
      page(
        'Which one do I need?',
        `Ask yourself what has to be known first. Does a child need something from its parent? Then *before*. Does the parent need something from its children? Then *after*. Do you need them sorted? *Between*. Are you looking for whoever’s closest to the root? Floor by floor.`,
        tiles(
          ':copy: Before=Copy a tree, or print it.|:list: Between=Get everything in order.|:plus: After=Add up sizes, delete safely.|:telescope: Floors=Find the nearest one.',
        ),
      ),
    ],
  ),
  2911: lesson(
    [
      page(
        'A rule for every fork',
        `Here’s the idea that makes trees useful. At *every* fork, whatever is smaller goes to the left, and whatever is larger goes to the right. Not only the direct children, but everybody below them.

It’s called a [[binary search tree]]. Do you recognize it? It’s the halving from the sorted shelf, only that it’s tied together with strings. The middle of the shelf became the root.`,
        shape([
          row('10 20 30 40* 50 60 70', '3:middle', { from: false }),
          tree('(40* (20 10 30) (60 50 70))'),
        ]),
      ),
    ],
    [
      page(
        'Ask, and turn',
        `Looking for 50? Ask the root. 50 is larger than 40, so go right. At 60, it’s smaller, so go left. There it is. Three questions, and you’ve never even seen the left half.

If there’s nobody where you have to turn, then it isn’t here. And you know that for sure, because it couldn’t be anywhere else.`,
        walk(
          '40=50 is larger. Everything on the left is out of the game.|60=50 is smaller. So is the right branch.|50=Found, after three questions.',
          (i) =>
            shape(
              tree(
                [
                  '(40* (20 10 30) (60 50 70))',
                  '(40* (20- 10- 30-) (60* 50 70))',
                  '(40* (20- 10- 30-) (60* 50= 70-))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Shelf, lockers or tree?',
        `All three can find things quickly. So why would anybody need a tree? Because a shelf is slow when new things arrive, and lockers know nothing about order. The tree can do both.

It isn’t the best at anything. But it’s the only one without a weakness.`,
        choose(
          'find one|add one|give me the next larger',
          [
            'To {}: the sorted shelf needs about 20 looks, the lockers 1, the tree 20.',
            'To {}: the sorted shelf has to move half a million things, the lockers 0, the tree 0.',
            'To {}: on the sorted shelf it’s next door, in the tree a few steps. The lockers have to open every door.',
          ],
          (i) =>
            table(
              [
                'Structure|Work\nShelf|20 looks\nLockers|1 look\nTree|20 looks',
                'Structure|Work\nShelf|500,000 moves!!\nLockers|1 look\nTree|20 looks',
                'Structure|Work\nShelf|1 look\nLockers|1,000,000 looks!!\nTree|a few',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Check your whole family',
        `Here’s a tree with a mistake in it. Every child is on the correct side of its parent. 20 is left of 40, and 45 is right of 20. And yet, it’s wrong: 45 is somewhere to the left of 40.

If you look for 45, you’ll turn right at the root and never find it. The rule is about *everybody* on one side, not only about the direct children.`,
        shape(
          tree('(40* (20 10 45!) (60 50 70))', '40:everything_left_is_smaller'),
          '45 fits below 20, but not below 40',
        ),
      ),
      page(
        'Names, dates, anything',
        `A tree doesn’t need numbers. It only needs an answer to one question: which of these two comes first? Names have an order, and so do dates, prices and times.

That’s why a tree works for things that can’t be put into a formula. Just tell it how to compare two of them, and it does the rest.`,
        shape(tree('(Kim (Ada _ Cleo) (Sam Noor Zoe))')),
      ),
    ],
  ),
  2912: lesson(
    [
      page(
        'Get lost, and you’ve found the place',
        `Where does a new tag belong? Simply search for it. You ask, turn, ask, turn, and at some point you want to turn somewhere, and there’s nobody. *That’s* the place. If it had been in the tree, it would have been right here.

So putting something in is a search with one knot at the end. Nobody else has to move.`,
        shape(tree('(40* (20 10 30) (60* (50* _ 55+) 70))', '55:here')),
      ),
      page(
        'In a few lines',
        `The code is the sentence “a tree contains trees” once more. Is this tree empty? Then the new one is the whole tree. Otherwise, plant it into the left or the right one, and tie the result back on.

Don’t forget to tie it on! It’s the most common mistake. You create a wonderful new leaf, and it isn’t attached to anything.`,
        code(
          'def plant(node, tag):\n    if node is None:\n        return Node(tag)\n    if tag < node.tag:\n        node.left = plant(node.left, tag)\n    else:\n        node.right = plant(node.right, tag)\n    return node',
          [4, 6],
        ),
      ),
    ],
    [
      page(
        'The first one decides a lot',
        `Whoever’s planted first becomes the root and stays there. Everybody who comes later has to get past it. If the first one is from the middle, both sides will fill up. If it’s the smallest of all, the left side stays empty forever.`,
        choose(
          '40 first|10 first|70 first',
          [
            'With {}, three go to the left and three to the right.',
            'With {}, nobody can ever go to the left. Six are in line on the right.',
            'With {}, everybody is on the left.',
          ],
          (i) =>
            shape(
              tree(
                [
                  '(40* (20 10 30) (60 50 70))',
                  '(10* _ (40 (20 _ 30) (60 50 70)))',
                  '(70* (40 (20 10 30) (60 50 _)) _)',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'The same guests, other trees',
        `So the shape of the tree depends on *when* they came, not only on who came. The same five numbers can form 42 different trees! All of them are correct, and all of them give you the same sorted list. But in some you’ll need three questions, and in others five.`,
        dial(
          'Numbers',
          [1, 8, 5],
          (n) => {
            const ways = [1, 1, 2, 5, 14, 42, 132, 429, 1430][n]
            return `{} ${n === 1 ? 'number' : 'numbers'} can form **${ways.toLocaleString('en-US')}** different ${ways === 1 ? 'tree' : 'trees'}.`
          },
          (n) =>
            columns(
              Array.from(
                { length: n },
                (_, i) => `${i + 1}:${[1, 1, 2, 5, 14, 42, 132, 429, 1430][i + 1]}`,
              ).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'What about twins?',
        `Two things with the same number: left or right? You can send equal ones to the right, as in the code above. Or you don’t create a second node at all, and put a counter on the first one. “Three of these.”

Decide once, write it down, and do it the same way in every function. Most strange errors in trees begin with two people who decided differently.`,
        compare(
          'To the right=Each has its own node. They form a small chain.',
          'A counter=One node that says how many there are.',
          shape(tree('(40 20 (60 _ (60_ _ 60__)))')),
          shape(tree('(40 20 60/3x)')),
        ),
      ),
    ],
  ),
  2913: lesson(
    [
      page(
        'The easy ones',
        `Somebody picks up number 10. It’s a leaf, so you cut it off. Done.

Somebody picks up 60, and below it hangs a single branch. Take 60 out and tie the branch to whoever was above. Nothing gets mixed up, because everything in this branch was on the correct side already.`,
        shape(tree('(40 (20 10! 30) (60! _ (80 70 90)))'), 'Both can go without any trouble'),
      ),
      page(
        'The one with two branches',
        `Now somebody picks up 40, the root. There are two branches and only one free place above them. You can’t tie both to the same string.

So leave the place where it is, and look for somebody who can *fill* it. Who could stand there, so that everyone on the left is still smaller, and everyone on the right still larger? There are exactly two candidates.`,
        shape(tree('(40! (20 10 30*) (60 50* 70))', '30:just_below 50:just_above')),
      ),
    ],
    [
      page(
        'The next larger one moves in',
        `Take the smallest one on the right side. Go right once, and then left, left, left until you can’t anymore. It’s larger than everybody on the left, and smaller than everybody else on the right. A perfect fit.

And it’s easy to remove from its old place, because it has no left branch. Otherwise, it wouldn’t be the smallest!`,
        walk(
          'Who’s next?=Right once, then left as far as possible: 50.|It moves up=50 takes the place of 40.|Clean up=The old 50 is removed. It had at most one branch, so that’s easy.',
          (i) =>
            shape(
              tree(
                [
                  '(40! (20 10 30) (60* (50* _ 55) 70))',
                  '(50+ (20 10 30) (60 (·~ _ 55) 70))',
                  '(50 (20 10 30) (60 55 70))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'Three cases, and no more',
        `However large the tree is, there’s no fourth case. Count the branches below the one that leaves: none, one or two. The first two are quick, and the third one becomes one of them after a single swap.`,
        choose(
          'no branch|one branch|two branches',
          [
            'With {}, cut it off.',
            'With {}, the branch moves up and takes its place.',
            'With {}, the next larger one takes its place, and that one has one branch at most.',
          ],
          (i) =>
            shape(tree(['(40 (20 10! 30) 60)', '(40 (20! 10 _) 60)', '(40 (20! 10 (30 25* _)) 60)'][i])),
        ),
      ),
    ],
    [
      page(
        'Or only pretend',
        `Some programs don’t remove anything. They put a small mark on the node: “gone”. A search walks past it as before, because it still shows the way.

That’s quick and safe, and the tree slowly fills up with ghosts. You know this from the notes in the lockers. So now and then, you build it again without them.`,
        shape(tree('(40- (20 10- 30) (60 50 70))', '40:gone,_but_still_a_signpost')),
      ),
    ],
  ),
  2914: lesson(
    [
      page(
        'One at a time, please',
        `A visitor wants to see the things in order. Not all of them, just the first few. Then maybe the next one. And the next. If you walked through the whole tree first and wrote down a million numbers, that would be a waste.

You need somebody who can stop in the middle, remember the place, and go on later. That’s called an [[iterator]].`,
        shape([
          tree('(40 (20= 10= 30*) (60 50 70))', '30:here_I_stopped'),
          row('10= 20= 30= _ _ _ _', '', { from: false }),
        ]),
      ),
      page(
        'What do I have to remember?',
        `You’re at 30 and want to know who’s next. It’s 40. But 30 doesn’t know that! It only knows who’s *below* it, and not who’s above.

So remember those you’ve walked past and still owe a visit. There are never more of them than the tree has floors. For a million things, that’s about twenty notes.`,
        lengths('The whole list:1000000|The notes:20', 'numbers', 'What you have to keep in your head'),
      ),
    ],
    [
      page(
        'A pile of promises',
        `Here’s how it works. Walk to the left as far as you can, and put everyone you pass onto a pile: “I’ll come back to you.” The top one is next. When you’ve taken it, look at its right branch, and do the same there.

That’s all. The pile is exactly what the computer would have remembered for you if the function had called itself.`,
        walk(
          'Start=Left, left, left. 40, 20 and 10 are on the pile.|Take 10=It has no right branch. So the next one is 20.|Take 20=It has one: 30. Put it on the pile.|Take 30=Nothing on its right. Now 40’s turn has come.',
          (i) =>
            shape([
              tree(
                [
                  '(40* (20* 10* 30) (60 50 70))',
                  '(40* (20* 10= 30) (60 50 70))',
                  '(40* (20= 10= 30*) (60 50 70))',
                  '(40* (20= 10= 30=) (60 50 70))',
                ][i],
              ),
              row(['40 20 10*', '40 20*', '40 30*', '40*'][i], '', { name: 'pile', from: false }),
            ]),
        ),
      ),
      page(
        'Is that quick?',
        `Sometimes, one step is long. After 30 comes 40, and that’s right there. After 40, you have to go right and then all the way down to the left. But each string in the tree is walked down once and up once, never more often. So on average, it’s two steps for each number.`,
        flip(
          'A short step=From 30 to 40. It’s on top of the pile.',
          'A long step=From 40 to 50. Once to the right, then left until the end.',
          shape(tree('(40* (20 10 30=) (60 50 70))')),
          shape(tree('(40= (20 10 30) (60* 50* 70))')),
        ),
      ),
    ],
    [
      page(
        'Python has a word for it',
        `A function that can stop in the middle and go on later? In Python and JavaScript, \`yield\` does this. “Here’s one. Call me when you need the next.”

The language keeps the pile for you. And because nothing is calculated until somebody asks, you can walk through the tree in a loop and simply stop after three.`,
        code(
          'def walk(node):\n    if node:\n        yield from walk(node.left)\n        yield node.tag\n        yield from walk(node.right)\n\nfor tag in walk(root):\n    print(tag)\n    if tag > 20: break',
          [3],
        ),
      ),
    ],
  ),
  2915: lesson(
    [
      page(
        'From Monday to Wednesday',
        `“I lost it between Monday and Wednesday.” “I’m looking for something from 20 to 40 euros.” “All names with Sch.” People rarely ask for exactly *one* thing. They ask for a *range*.

Lockers are helpless here. They’d have to try every single number in between. A tree was made for this.`,
        shape(tree('(40= (20= 10 (30= 25= 35=)) (60 50 70))'), 'Everything from 20 to 40'),
      ),
    ],
    [
      page(
        'Where nothing can be',
        `At each fork, ask two questions. Could there be something for me on the left? Only if the one here is larger than my lower limit. On the right? Only if it’s smaller than my upper limit.

If the answer is no, you skip a *whole branch*, however large it is. You don’t have to look, because you know what can’t be in it.`,
        walk(
          '40=Larger than 20, so go left. But not smaller than 40, so the right side is out.|20=It’s in the range. On its left are only smaller ones, so skip them.|30=In the range as well. Look at both sides.|Done=Five found, five asked. Four were never touched.',
          (i) =>
            shape(
              tree(
                [
                  '(40* (20 10 (30 25 35)) (60- 50- 70-))',
                  '(40= (20* 10- (30 25 35)) (60- 50- 70-))',
                  '(40= (20= 10- (30* 25 35)) (60- 50- 70-))',
                  '(40= (20= 10- (30= 25= 35=)) (60- 50- 70-))',
                ][i],
              ),
            ),
        ),
      ),
      page(
        'What does it cost?',
        `You pay for the way down to the edge of the range, and then for each thing you find. The rest of the tree costs nothing. So for a small piece of a huge tree, it’s a bargain.`,
        dial(
          'Found',
          '1|10|*100|10000',
          (n) =>
            `For {} results out of a million, you ask about **${(20 + 20 + n).toLocaleString('en-US')}**.`,
          (n) => columns(`The way there:40|The results:${n}`, '', 'Questions'),
        ),
      ),
    ],
    [
      page(
        'The nearest one',
        `“Do you have something for about 33 euros?” There isn’t anything for exactly 33. What’s the closest below and the closest above?

Search for 33, and remember two things on the way. Whenever you turn right, the one you’ve just passed is the best from *below* so far. Whenever you turn left, it’s the best from *above*. When you get lost at the end, you’re holding both.`,
        shape(tree('(40* (20* 10 (30* 25 35*)) (60 50 70))', '30:closest_below 35:closest_above')),
      ),
      page(
        'Calendars are full of it',
        `Is this room free from 2 to 3? Look for the last meeting that starts before 3. If it ends before 2, you’re fine. One search in a tree, and no walk through the whole day.

Databases, maps, auctions, train schedules: wherever “the next one after this” is an everyday question, there’s a tree behind it.`,
        tiles(
          ':calendar: Meetings=The last one before 3 o’clock.|:clock: Trains=The next one after 8:15.|:scale: Prices=The cheapest above my limit.|:list: Pages=Entries 200 to 220, in order.',
        ),
      ),
    ],
  ),
  2916: lesson(
    [
      page(
        'Bram plants in order',
        `Bram has a pile of tags, and since Bram is a tidy person, the tags are sorted: 1, 2, 3, 4 and so on. Each one goes into the tree. Each one is larger than everybody before it, so each one goes to the far right.

What comes out isn’t a tree. It’s a chain with an extra string that nobody uses.`,
        shape(tree('(1 _ (2 _ (3 _ (4 _ 5*))))')),
      ),
      page(
        'And this is the normal case!',
        `You’d think it’s bad luck. But sorted data is everywhere. Numbers that count up, dates, names from a list that somebody has already sorted. The worst case for this tree is the most ordinary thing in the world.

A million sorted tags mean a million floors. Your quick search is now slower than the plain shelf you came from.`,
        lengths(
          'Sorted:1000000|Shuffled:50|As flat as possible:20',
          'floors',
          'A tree with a million tags',
        ),
      ),
    ],
    [
      page(
        'Chance is your friend',
        `If they come in random order, it goes surprisingly well. The tree gets about two and a half times as high as it has to be, and the average way is even shorter. So shuffle before you plant!

Only, you usually can’t. Things arrive when they arrive, and the tree has to be ready right now.`,
        flip(
          'In order=Seven tags, seven floors.',
          'Shuffled=The same seven, four floors.',
          shape(tree('(1 _ (2 _ (3 _ (4 _ (5 _ (6 _ 7))))))')),
          shape(tree('(5 (2 1 (3 _ 4)) (6 _ 7))')),
        ),
      ),
      page(
        'How high does it get?',
        `Compare the three cases as the tree grows. The best one only gets a floor higher each time the number of tags doubles. The shuffled one follows it at some distance. And the sorted one goes its own way.`,
        dial(
          'Tags',
          '15|100|*1000|1000000',
          (n) =>
            `With {} tags: at least **${Math.ceil(Math.log2(n + 1))}** floors, about **${{ 15: 6, 100: 13, 1000: 22, 1000000: 50 }[n]}** if they’re shuffled, and **${n.toLocaleString('en-US')}** if they’re sorted.`,
          (n) =>
            columns(
              `Best:${Math.ceil(Math.log2(n + 1))}|Shuffled:${{ 15: 6, 100: 13, 1000: 22, 1000000: 50 }[n]}|Sorted:${Math.min(n, 120)}`,
              '',
              n > 120 ? 'The right one goes on far above the edge' : 'Floors',
            ),
        ),
      ),
    ],
    [
      page(
        'So the tree has to help itself',
        `A tree that only works if its guests arrive in a nice order isn’t good enough. You want one that notices when it gets crooked, and straightens itself up, a little bit with each guest.

It sounds like a lot of work. In the next unit, you’ll see that two strings are enough. And there isn’t just one way to do it, but about half a dozen.`,
        labels(
          'stack',
          'Measure=Notice when one side gets too high.|Turn=Change two strings, and keep the order.|Roll dice=Make bad luck impossible to plan.|Use wider nodes=More than two branches at each fork.',
        ),
      ),
    ],
  ),
}
