import {
  balance,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  labels,
  lengths,
  lesson,
  page,
  parts,
  race,
  stack,
  steps,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'
import { chain, row, shape, slots } from '../draw.ts'

export default {
  2877: lesson(
    [
      page(
        'A hunt through the office',
        `“The key is behind the door.” Behind the door hangs the key, and on it a slip: “The glove is under the sink.” You don’t need a plan of the building for this. You only need to know where to start. Everything else, you learn on the way.

A [[linked list]] is such a hunt. Each piece holds a thing and the address of the next piece.`,
        shape(chain('hat > key > glove > phone', 'hat:start')),
      ),
      page(
        'Anywhere on the street',
        `The pieces don’t need to be next to each other. One is at house number 2040, the next at 1108, and another at 5512. Nobody has to move when something new arrives, because there’s no “next to” that could be disturbed.

The last piece points at nothing. In Python that’s \`None\`, in other languages \`null\`. It means: the hunt ends here.`,
        table('House|Thing|Next\n2040|hat|1108\n1108|key|5512\n5512|glove|nothing!!'),
      ),
    ],
    [
      page(
        'You can only follow',
        `Which is the fifth piece? On a shelf, that’s one calculation. In a chain, nobody knows. You have to start at the front and follow the string, four times.

So “give me number i” takes i steps. What a chain can do in exchange comes in the next lesson.`,
        dial(
          'Number',
          [0, 7, 4],
          (n) =>
            `To reach piece number {}, you follow the string **${n === 1 ? 'once' : n ? n + ' times' : 'not at all'}**. On a shelf, it’s always one look.`,
          (n) =>
            shape(
              chain(
                Array.from(
                  { length: 8 },
                  (_, i) => 'abcdefgh'[i] + (i < n ? '*' : i === n ? '=' : ''),
                ).join(' > '),
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Lose the start, lose everything',
        `Nobody keeps a list of the pieces. The program only knows the first one. If you write something else into this variable, the whole chain is out of reach, although every piece is still there.

In Python or Java, the [[garbage collector]] then clears it away. In C, it stays forever and takes up room. That’s a memory leak.`,
        story(
          'A chain=The variable `first` holds on to the hat.|Oops=`first = None`. Nobody can reach the hat anymore, so nobody can reach the rest.',
          (i) => shape([chain('hat > key > glove', 'hat:first'), chain('hat~ > key~ > glove~')][i]),
        ),
      ),
      page(
        'One of the oldest ideas around',
        `Linked lists are older than most programming languages. In 1955 and 1956, Allen Newell, Cliff Shaw and Herbert Simon used them for a program that proved theorems. They didn’t know in advance how long a proof would become, and memory was tiny.

Since then, the string has turned up everywhere: in trees, in graphs, in the history of Git. Learn the knots here, and you’ll know them there.`,
        walk(
          'A chain=Each piece knows one other. That’s where we are now.|A tree=Each piece knows two or more below it.|A map=Each piece may know any other, even in circles.',
          (i) =>
            shape(
              [
                chain('a > b > c'),
                {
                  kind: 'tree',
                  roots: ['a'],
                  nodes: [
                    {
                      id: 'a',
                      text: 'a',
                      kids: [
                        ['b', ''],
                        ['c', ''],
                      ],
                    },
                    { id: 'b', text: 'b', kids: [] },
                    { id: 'c', text: 'c', kids: [] },
                  ],
                } as const,
                {
                  kind: 'web',
                  nodes: [
                    { id: 'a', text: 'a', x: 0, y: 0 },
                    { id: 'b', text: 'b', x: 1, y: 1 },
                    { id: 'c', text: 'c', x: 2, y: 0 },
                  ],
                  ways: [
                    { from: 'a', to: 'b' },
                    { from: 'b', to: 'c' },
                    { from: 'c', to: 'a' },
                  ],
                } as const,
              ][i] as never,
            ),
        ),
      ),
    ],
  ),
  2878: lesson(
    [
      page(
        'Two knots, and it’s in',
        `The hat points at the key. Now a ring should go in between. Tie the ring to the key, then tie the hat to the ring. That’s all. No other piece even notices.

Whether there are three pieces behind it or three million makes no difference. If you already stand at the right place, putting something in is *O(1)*.`,
        shape([
          chain('hat > key > glove', '', '', { name: 'before' }),
          chain('hat* > ring+ > key > glove', '', '', { name: 'after' }),
        ]),
      ),
      page(
        'The order matters',
        `Do it the other way around and tie the hat to the ring first. Now who still knows where the key is? Nobody. The only slip with its address was in the hat, and you’ve just written over it.

So first let the new piece hold on to the rest. Then let go. People who climb have the same rule.`,
        flip(
          'The right order=The ring holds the key. Then the hat may let go.',
          'The wrong order=The hat lets go first, and the rest of the chain is gone.',
          shape(chain('hat key+ ring+', '', 'hat>key ring>key')),
          shape(chain('hat ring+ key~ glove~', '', 'hat>ring key>glove')),
        ),
      ),
    ],
    [
      page(
        'Taking out is a single knot',
        `To take out the key, the hat points straight at the glove. The key still points at the glove as well, but that doesn’t bother anybody, because nobody points at the key anymore.

Notice who does the work here. It’s the piece *before* the key. So you always have to stand one place ahead of the one you want to remove.`,
        shape(chain('hat* key~ glove', 'hat:you_stand_here', 'hat>glove key>glove')),
      ),
    ],
    [
      page(
        'The small print',
        `“A linked list inserts in O(1)” is in every textbook, and it’s true if you’re already there. But how did you get there? If you first had to walk through half of the chain, it was O(n) after all.

So the sentence helps if you’re walking along anyway, or if somebody has kept the address for you. Otherwise, it’s just small print.`,
        race(
          'Knots only:2|Find it, then knots:502|Shelf, move over:500',
          'steps',
          'In the middle of 1,000 things. Finding the place is the expensive part.',
        ),
      ),
      page(
        'What a chain is good at',
        `There are jobs where you really are there already. At the front, for example: the first piece is always known. Or when you walk through a list anyway and throw things out along the way. Or when you cut a chain in two and tie half of it to another one.

That last one is special. Moving a million things into another list takes two knots.`,
        tiles(
          ':plus: At the front=New pieces go in without a search.|:cut: While walking=You’re at the right place anyway.|:link: Tie together=Two whole chains become one with a single knot.|:lock: Nobody moves=An address that somebody wrote down stays valid.',
        ),
      ),
    ],
  ),
  2879: lesson(
    [
      page(
        'The first one is always special',
        `To remove a piece, you stand on the one before it. But what stands before the first? Nothing. So every function gets an extra case: *if it’s the first one, change the start instead.*

And what if the chain is empty? Another special case. Forget one of them, and the program works for months until somebody removes the first hat.`,
        code(
          'if first.name == name:\n    first = first.next      # special\nelse:\n    before = first\n    while before.next:\n        ...                 # the usual',
          [0, 1],
          'Two programs for one job',
        ),
      ),
    ],
    [
      page(
        'Screw a hook into the wall',
        `Put an empty piece at the front, one that never leaves. It holds nothing, it’s just there. Now every real piece has something before it, even the first one.

And the special cases? Gone. An empty chain is a hook with nothing on it. This piece is called a [[sentinel]] or a dummy, and it’s one of those ideas that make a program shorter *and* safer.`,
        shape(chain('hook- > hat > key > glove', 'hook:always_here')),
      ),
      page(
        'The same line for everybody',
        `With the hook, “remove the next one” is a single line, no matter where you stand. On the hook, it removes the first. On the key, it removes the glove.

Change the place and see that nothing else changes.`,
        choose(
          'the hook|the hat|the key',
          [
            'Standing on {}, `here.next = here.next.next` takes out the hat.',
            'Standing on {}, `here.next = here.next.next` takes out the key.',
            'Standing on {}, `here.next = here.next.next` takes out the glove.',
          ],
          (i) =>
            shape(
              [
                chain('hook* hat~ key glove', '', 'hook>key hat>key key>glove'),
                chain('hook hat* key~ glove', '', 'hook>hat hat>glove key>glove'),
                chain('hook hat key* glove~', '', 'hook>hat hat>key'),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Build a chain from the front to the back',
        `The hook also helps when you *make* a chain. You keep a finger on the last piece, tie each new one to it, and step on. At the beginning, the last piece is the hook itself. So you never have to ask whether there’s already something there.

At the end, you return \`hook.next\`. The hook stays behind, like scaffolding.`,
        story(
          'Start=Only the hook. The finger is on it.|First piece=Tied to the hook, and the finger moves on.|And so on=Each one is tied to the piece under the finger.|Done=Return what hangs on the hook.',
          (i) =>
            shape(
              [
                chain('hook-', 'hook:last'),
                chain('hook- > hat+', 'hat:last'),
                chain('hook- > hat > key+', 'key:last'),
                chain('hook~ > hat= > key='),
              ][i],
            ),
        ),
      ),
      page(
        'Small lies that simplify life',
        `The hook isn’t the only trick of this kind. Put the tag you’re looking for at the very end of a shelf, and your search doesn’t have to check for the end anymore. It always finds something.

Or write “infinitely large” behind two sorted lists, and merging them needs no special case. A value that isn’t real, but makes every real case look the same.`,
        parts(
          'row',
          'A hook=Every piece has somebody in front of it, even the first one.|A guard at the end=The search always stops, because the wanted tag is there for sure.|Infinity=When one list is empty, its “next” loses every comparison.|Zero at the front=In sums of ranges, place 0 holds a 0. You’ll see that in unit 11.',
        ),
      ),
    ],
  ),
  2880: lesson(
    [
      page(
        'Who’s in front of me?',
        `Somebody gives you a piece from the middle of a chain and says, “Take this one out.” You know the piece, and you know what’s behind it. But the piece *in front* of it has to be changed, and there’s no string in that direction.

So you walk from the start, just to find your own neighbor. In a chain with a million pieces, that’s a long walk for one knot.`,
        shape(chain('hat > key > glove* > phone', 'hat:start_over glove:take_me_out')),
      ),
      page(
        'A second string',
        `Give each piece a string in both directions, \`next\` and \`prev\`. Now a piece can leave on its own. It tells its two neighbors about each other and goes: “You two, hold hands.”

That’s a [[doubly linked list]]. It costs eight more bytes per piece, and each change has to tie twice as many knots.`,
        labels(
          'row',
          'prev=The address of the piece in front.|thing=What it’s all about.|next=The address of the piece behind.',
        ),
      ),
    ],
    [
      page(
        'Four knots to put one in',
        `The new piece has to know both neighbors, and both neighbors have to know the new piece. That makes four knots. First the two at the new piece, because that can’t break anything. Then the other two.

It’s easy to forget one, and the mistake is sneaky. Forward, everything looks fine. Only the way back leads somewhere else.`,
        walk(
          'Left hand=The ring holds on to the hat. Nothing is broken yet.|Right hand=The ring holds on to the key.|From the left=The hat now points at the ring.|From the right=And the key points back at the ring. Done.',
          (i) =>
            shape(
              [
                chain('hat ring+ key', '', 'hat>key key<hat ring<hat'),
                chain('hat ring+ key', '', 'hat>key key<hat ring<hat ring>key'),
                chain('hat ring+ key', '', 'hat>ring key<hat ring<hat ring>key'),
                chain('hat <> ring= <> key'),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where you need it',
        `You need both directions when you get a piece from *outside* and want to move it. A music player that jumps back to the previous song. An undo history. Or a cache that moves whatever you’ve just used to the front.

That last one is so common that you’ll build it in unit 6. There, lockers and a chain with two strings work together.`,
        tiles(
          ':play: Playlist=Back and forth from any song.|:undo: History=One step back, one step forward.|:archive: Cache=Move what’s been used to the front, right away.|:x: Cancel=A task leaves the line without a search.',
        ),
      ),
      page(
        'One sentence that must be true',
        `For a chain with two strings, there’s a card on the wall too: *my next one’s previous one is me*. For each piece, except at the ends.

Three lines of program can check it. If you ever write such a list, write these three lines first.`,
        flip(
          'True everywhere=The key’s next is the glove, and the glove’s previous is the key.',
          'One knot forgotten=The hat points at the glove. But going back from the glove, you arrive at the key.',
          shape(chain('hat <> key <> glove')),
          shape(chain('hat key! glove', '', 'hat>glove key>glove key<hat glove<key')),
        ),
      ),
    ],
  ),
  2881: lesson(
    [
      page(
        'The end is the beginning',
        `Tie the last piece to the first one, and you get a ring. There’s no start and no end anymore, only a “here”. For some things, that’s exactly right: whose turn is it? After the last player comes the first again.

Operating systems let programs take turns this way. Linux ties most of its lists into rings with a hook, because then no piece ever points at nothing.`,
        shape(chain('Ada > Ben > Cleo > Dan', 'Ben:your_turn', 'Dan>Ada')),
      ),
      page(
        'A ring that nobody wanted',
        `Most of the time, a ring is an accident. One wrong knot, and the last piece points back at the third. Now walk to the end. You never arrive. The program doesn’t crash, it just hangs there, warm and busy.

You can’t see it from any single piece. Each one looks fine. Only the walk as a whole goes wrong.`,
        shape(
          chain('hat > key > glove > phone > teddy', 'hat:start', 'teddy>glove'),
          'After teddy comes glove, again and again',
        ),
      ),
    ],
    [
      page(
        'Two walkers, one track',
        `How do you notice it? You could write down where you’ve been, but that takes memory. There’s a nicer way. Send two walkers, one of them twice as fast.

If the path ends, the fast one gets there and says so. If there’s a ring, the fast one comes up from behind and, sooner or later, stands right next to the slow one. This is called Floyd’s tortoise and hare.`,
        compare(
          'A straight path=The fast one reaches the end. No ring.',
          'A ring=The gap shrinks by one with each step, so they must meet.',
          shape(chain('1 > 2+ > 3 > 4!', '2:slow 4:fast')),
          shape(chain('1 > 2 > 3= > 4 > 5', '3:both', '5>2')),
        ),
      ),
      page(
        'Why can’t it jump over?',
        `The fast one takes two steps and the slow one takes one. Seen from the slow one, the other comes closer by exactly one place each time. Five behind, four, three, two, one, here. It can’t skip anything.

If it were three times as fast, the gap would shrink by two, and in some rings, they’d pass each other for a while.`,
        dial(
          'Places behind',
          [1, 6, 5],
          (n) =>
            `If the fast one is {} place${n === 1 ? '' : 's'} behind, they meet after **${n} step${n === 1 ? '' : 's'}**.`,
          (n) =>
            shape(
              row(
                Array.from({ length: 8 }, (_, i) =>
                  i === 7 ? 'slow+' : i === 7 - n ? 'fast!' : '_',
                ).join(' '),
                '',
                { from: false },
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'It works without a chain, too',
        `The trick doesn’t need any strings. It needs only a rule that says where to go next. A game that always makes the same move in the same situation. A random number generator that starts to repeat. A chain of messages that forward to each other.

Wherever “next” is fixed, you’ll end up in a ring or at an end. Two walkers find out which, and remember nothing at all.`,
        choose(
          'a game|a list of random numbers|forwarded mail',
          [
            'In {}, the same position comes back, and from then on, every move repeats.',
            'In {}, a number turns up that was there before, so everything after it was there before as well.',
            'With {}, Ada sends it to Ben, Ben to Cleo, and Cleo back to Ada.',
          ],
          (i) =>
            shape(
              [
                chain('start > move > trade > wait', 'start:go', 'wait>move'),
                chain('7 > 3 > 9 > 4 > 1', '7:go', '1>9'),
                chain('Ada > Ben > Cleo', 'Ada:go', 'Cleo>Ada'),
              ][i],
            ),
        ),
      ),
    ],
  ),
  2882: lesson(
    [
      page(
        'Everything points the wrong way',
        `The chain goes from the oldest thing to the newest, but the customer wants the newest first. You could carry everything into a new chain. Or you leave every piece where it is and only turn the strings around.

It’s one walk, and it needs no extra room. It’s also among the most popular interview questions of all time, because it shows whether somebody can think in strings.`,
        shape([
          chain('hat > key > glove', 'hat:first', '', { name: 'before' }),
          chain('hat key glove', 'glove:first', 'key>hat glove>key', { name: 'after' }),
        ]),
      ),
      page(
        'You need three fingers',
        `One finger is on the piece you’re turning. One is on the part that’s done, because the string has to go there. And the third one holds the rest. As soon as you turn the string, nobody else knows where the rest is.

Forget the third finger, and you’ll hold a single hat in your hand while the rest of the chain is gone.`,
        labels(
          'row',
          'behind=What’s already turned around. Empty at first.|here=The piece in your hand.|ahead=The rest. Hold it *before* you turn the string.',
        ),
      ),
    ],
    [
      page(
        'Turn one, step on',
        `The same four moves, again and again. Hold the rest. Turn the string. Move both fingers on by one. After each round, the promise is true: everything in \`behind\` is turned around, and everything from \`here\` on is untouched.

When \`here\` is empty, \`behind\` is the new beginning.`,
        walk(
          'At the start=Nothing is turned around yet.|After one=The hat points at nothing. It’ll be the end.|After two=The key points at the hat.|After three=The glove is the new start.',
          (i) =>
            shape(
              [
                chain('hat > key > glove', 'hat:here'),
                chain('hat= key glove', 'hat:behind key:here', 'key>glove'),
                chain('hat= key= glove', 'key:behind glove:here', 'key>hat'),
                chain('hat= key= glove=', 'glove:behind', 'key>hat glove>key'),
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Or let the computer remember',
        `You can also say: “Turn around everything behind me first, and then tie it to me.” That’s [[recursion]], and it’s short and pretty. But each call waits for the next one, and all of them have to be remembered. With a chain of 100,000 pieces, Python gives up.

The three fingers need the same tiny bit of room for ten pieces and for ten million.`,
        columns('Three fingers:3|Recursion:100000', '', 'Addresses to remember for 100,000 pieces'),
      ),
      page(
        'The same knots in new clothes',
        `Once you can turn a chain, many other puzzles turn out to be the same one. Turn around only the first three. Turn pairs. Check whether a word reads the same in both directions: turn the back half around and compare.

Each time, it’s the three fingers, and the question is only where they begin and where they stop.`,
        choose(
          'all of it|the first two|every pair',
          [
            'If you turn {}, `a b c d` becomes `d c b a`.',
            'If you turn {}, `a b c d` becomes `b a c d`. The old first one has to be tied to the rest.',
            'If you turn {}, `a b c d` becomes `b a d c`.',
          ],
          (i) => shape(chain(['d= > c= > b= > a=', 'b= > a= > c > d', 'b= > a= > d* > c*'][i])),
        ),
      ),
    ],
  ),
  2883: lesson(
    [
      page(
        'The textbook says it’s a tie',
        `Walk through a million numbers, once on a shelf, once in a chain. Both take a million steps. Then you start the stopwatch, and the chain needs ten times as long. Sometimes fifty.

You already know the reason from unit 1. On the shelf, eight numbers come with each trip to memory. In the chain, each piece may be somewhere else, and the processor can’t even guess ahead. It has to *read* a piece to know where the next one is.`,
        shape([
          row('1= 2= 3= 4= 5= 6= 7= 8=', '', { name: 'one trip for eight', from: false }),
          chain('1! > 2! > 3! > 4!', '', '', { name: 'one trip for each' }),
        ]),
      ),
      page(
        'Half of it is string',
        `A number has eight bytes. The string has eight as well. On top of that, each piece was asked for separately, and whoever hands out memory puts a label on it. In the end, a typical piece takes up 32 bytes, and only eight of them are the number.

So less of what you want fits into the cache, and it all gets even slower.`,
        columns(
          'Shelf:8|Chain:32|Both ways:48',
          'bytes',
          'For one number of eight bytes, in a typical C program',
        ),
      ),
    ],
    [
      page(
        'Even in the middle',
        `Surely the chain wins when you insert in the middle? People have measured it. For small things such as numbers, the shelf usually wins even then. Finding the place takes the chain longer than the shelf needs to find it *and* move half of its contents.

Moving is what a computer does best: everything is side by side, and it goes in one sweep.`,
        balance('find it: a trip for each', 'move them: one sweep', -1),
      ),
      page(
        'Small shelves on a string',
        `You don’t have to choose. Take pieces that hold several things each: a small shelf with eight places, and a string to the next one. This is an [[unrolled linked list]]. Most looks are free now, and a new thing only pushes a few neighbors aside.

You’ll meet this mixture again and again. Python’s \`deque\` is built like this, and so are the trees inside databases.`,
        dial(
          'Numbers',
          '1|2|4|*8|16',
          (n) => {
            const bytes = (8 * n + (n > 1 ? 16 : 8)) / n
            return `With {} in each piece, a number costs **${+bytes.toFixed(1)} bytes**, and only every ${n === 1 ? '' : n + 'th '}look is a trip.`.replace(
              'every look',
              'each look',
            )
          },
          (n) =>
            shape(
              slots(
                ['1st', '2nd', '3rd']
                  .map(
                    (name, p) =>
                      name +
                      '=' +
                      Array.from({ length: n }, (_, i) => p * n + i + (i ? '=' : '*')).join(' '),
                  )
                  .join('|'),
                true,
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'When the chain still wins',
        `It isn’t useless at all. If the things are large, moving them hurts. If others hold addresses of them, they must not move. If one long wait is worse than many short ones, a chain never makes you wait for a big move.

And as a *part* of other structures, it’s everywhere: in lockers, in caches, in graphs.`,
        parts(
          'grid',
          'Walk through everything=The shelf. Most of it is already in the cache.|Go to place i=The shelf. One calculation.|Many small things=The shelf. In a chain, you’d mostly store string.|Large things that must not move=The chain. Only addresses change.|Take out a piece you hold=The chain, with strings in both directions.|Cut and tie whole parts=The chain. Two knots for a million things.',
        ),
      ),
    ],
  ),
  2884: lesson(
    [
      page(
        'A string is only a number',
        `The address in a piece is a number, and nothing forces you to use *house* numbers. Put all pieces on one shelf and write down the *place* of the next one instead. A second shelf with numbers, and you have a chain without a single pointer.

It can be saved to a file and sent over a network, and it’s still correct on the other side. Real addresses wouldn’t be.`,
        shape([
          row('hat glove phone key', '0:first', { name: 'things' }),
          row('3 2 end 1', '', { name: 'next', from: false }),
        ]),
      ),
      page(
        'Follow it with your finger',
        `Start at place 0: hat. Its number says 3, so go to place 3: key. That one says 1: glove. Then 2: phone. And there it says “end”.

The order on the shelf is hat, glove, phone, key. The order in the chain is hat, key, glove, phone. Both are true at the same time.`,
        walk(
          'Place 0=The hat. Next is 3.|Place 3=The key. Next is 1.|Place 1=The glove. Next is 2.|Place 2=The phone. It’s the end.',
          (i) =>
            shape([
              row(
                [
                  'hat* glove phone key',
                  'hat- glove phone key*',
                  'hat- glove* phone key-',
                  'hat- glove- phone* key-',
                ][i],
                '',
                { name: 'things' },
              ),
              row(['3* 2 end 1', '3 2 end 1*', '3 2* end 1', '3 2 end* 1'][i], '', {
                name: 'next',
                from: false,
              }),
            ]),
        ),
      ),
    ],
    [
      page(
        'The free places hold hands',
        `Where does a new thing go? You could search for an empty place, but that takes time. Better: tie all the free places into a chain of their own, a [[free list]]. The “next” numbers of the empty places aren’t in use anyway.

Need a place? Take the first one from that chain. Finished with one? Put it at the front. Both take a single step.`,
        shape([
          row('hat _ glove _ _', '0:first 1:free', { name: 'things' }),
          row('2 3= end 4= end=', '', { name: 'next', from: false }),
        ]),
      ),
    ],
    [
      page(
        'Who else works like this',
        `The program that hands out memory in C does it: freed blocks are tied together *inside* the free blocks. Databases tie their empty pages together in the same way. And games keep thousands of sparks on one shelf and reuse the places.

Fewer requests for memory, everything close together, and still two knots to change the order.`,
        stack(
          'Your program: give me a piece|The free list: take the first one|One big shelf, asked for once',
          1,
        ),
      ),
      page(
        'What string can do, and what it can’t',
        `String gives you freedom: nothing has to move, and everything can be rearranged. It costs you trips to memory, and the ability to jump to a place.

In the next unit, you’ll use both, shelf and string, for the two most ordinary things in the world: a pile and a line.`,
        parts(
          'stack',
          'First tie, then let go=The new piece holds on to the rest before the old one lets go.|A hook saves special cases=An empty piece at the front, and nobody is first anymore.|Two strings=Whoever knows both neighbors can leave alone.|Two walkers=They find a ring without writing anything down.|Three fingers=And every chain can be turned around.',
        ),
      ),
    ],
  ),
}
