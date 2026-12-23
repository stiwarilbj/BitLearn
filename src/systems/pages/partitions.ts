import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  chips,
  choose,
  compare,
  dial,
  lanes,
  lengths,
  lesson,
  lines,
  loop,
  page,
  shelf,
  sim,
  steps,
  story,
  strip,
  table,
  tiles,
  versus,
} from '../../read/model.ts'

export const partitions = [
  lesson(
    [
      page(
        'Too big for one shelf',
        `An encyclopedia doesn’t fit into one book, so it comes in volumes. *A–Ch, Ci–F, G–K.* If you’re looking for *cloud*, you pull out one volume and leave the rest on the shelf.

Databases do the same when the data or the traffic is too much for one machine. The parts are called [[shards|shard]], and splitting data this way is [[partitioning]].`,
        shelf('A–Ch:6|Ci–F:5|G–K:6|L–P:7|Q–Z:6'),
      ),
      page(
        'Neighbors stay together',
        `With [[range partitioning]], each shard holds one continuous stretch of keys. A small table remembers where the borders are, and everybody uses it to find the right place.

The big advantage is that things that belong next to each other *are* next to each other. *All orders from March* is one stretch, so it’s one visit.`,
        dial(
          'Day of March',
          [1, 31, 12],
          (n) =>
            `March {} is on shard **${n <= 10 ? 'A (days 1 to 10)' : n <= 20 ? 'B (days 11 to 20)' : 'C (days 21 to 31)'}**, and so are the days around it.`,
          (n) => strip('A: 1–10|B: 11–20|C: 21–31', [n <= 10 ? 0 : n <= 20 ? 1 : 2]),
        ),
      ),
    ],
    [
      page(
        'The last volume is always open',
        `There’s a weakness. If the key is a date, every new order belongs to *today*. All the writing happens on the last shard, while the others gather dust.

A shard that gets most of the work is called a [[hotspot]]. The data may be spread evenly, and the work still isn’t.`,
        bars(
          'Jan–Mar|Apr–Jun|Jul–Sep|Oct–Dec',
          [1, 2, 3, 94],
          'Share of today’s writes, with the date as the key',
          '%',
          100,
        ),
      ),
      page(
        'Borders can move',
        `Nobody has to guess the perfect borders on the first day. When a shard gets too big, the database cuts it in two, somewhere in the middle, and gives one half to another machine.

Splitting is easy because only one stretch is involved. All the other shards don’t even notice.`,
        story(
          'Full=Shard B holds keys 30 to 69 and is running out of space.|Cut=It’s split at 50, where half of its records are.|Move=Keys 50 to 69 go to a new machine D.|Update=The table now lists A, B, D and C, in that order.',
        ),
      ),
    ],
    [
      page(
        'Who knows the borders?',
        `Every request has to find its shard. So the table with the borders must be available everywhere, quickly, and it has to be right.

Clients usually keep a copy. If a shard has moved in the meantime, the old owner answers *not mine anymore, ask again*, and the client refreshes its copy.`,
        lanes('Client|Old owner|New owner', '0>1 Write 55|1>0 Not mine|0>2 Write 55|2>0 Saved'),
      ),
    ],
    [
      '',
      'Find the server that holds the first key and the one that holds the last. The scan needs those two and everyone between them.',
    ],
    [
      'Every key belongs to exactly one range, and the borders decide which.',
      'A range scan visits only the shards whose stretch it touches.',
    ],
    'It’s the last key of the first range.|It’s the first key of the second range.|It’s where the last range begins.',
  ),
  lesson(
    [
      page(
        'Dealing cards',
        `When you deal cards, neighbors in the deck end up with different players. Nobody gets all the aces because they happened to lie together. It’s fair *because* it ignores what’s on the cards.

[[hash partitioning]] deals out records like that. It’s a good answer to the hotspot from the last lesson.`,
        chips('Ana|Ben|Cleo|Ana|Ben|Cleo|Ana', [0, 3, 6]),
      ),
      page(
        'From a name to a number',
        `Names aren’t numbers, so how do you divide them? You run them through a [[hash]] function. It turns any text into a large number that looks random, but it’s always the same number for the same text.

The remainder then picks the shard. Even *anna1* and *anna2* usually land far apart.`,
        choose('anna1|anna2|bob', [
          'hash(“{}”) is 81,904,377. Divided by 4, it leaves 1, so it goes to **shard 1**.',
          'hash(“{}”) is 13,220,646. Divided by 4, it leaves 2, so it goes to **shard 2**.',
          'hash(“{}”) is 55,018,203. Divided by 4, it leaves 3, so it goes to **shard 3**.',
        ]),
      ),
    ],
    [
      page(
        'What you give up',
        `Now ask for *all customers from Anna to Bob*. They’re everywhere. You have to ask every shard and put the answers together. The slowest shard decides how long that takes.

So choose the method by the questions you expect. *This one thing* loves hashing. *Everything between* loves ranges.`,
        compare(
          'By range=“Anna to Bob” is one stretch on one shard.',
          'By hash=“Anna to Bob” is scattered. All four shards have to look.',
          strip('A|B|C|D', [0], 'ask|–|–|–'),
          strip('A|B|C|D', [0, 1, 2, 3], 'ask|ask|ask|ask'),
        ),
      ),
      page(
        'The trouble with the remainder',
        `You have 4 shards and add a fifth. Now you divide by 5, and nearly every remainder changes. Key 27 was in bucket 3 and is suddenly in bucket 2. Each dot below is a key, and its color shows where it lives.

Almost all the data has to move, just because you bought one machine. While it's moving, every shard is busy, and that's the moment when you needed help. We'll fix that in a few lessons.`,
        sim(
          'ring',
          { servers: 4, plain: true },
          'Add a fifth server and see how many of the keys have to move.',
          'servers>=5 moved>=50',
        ),
      ),
    ],
    [],
    ['', 'Divide by 5 and look only at what’s left. Start at 20 and go up one by one until 2 remains.'],
    [
      'A remainder spreads neighboring keys over different buckets, so ranges are scattered.',
      'The remainder alone decides the bucket, and it repeats every five keys.',
    ],
    '8 leaves nothing over.|12 is three times 4.|Two fours and one left.|Three fours and one left.|Six fours and three left.|Two fours and three left.',
  ),
  lesson(
    [
      page(
        'Ten lines, one famous baker',
        `A market has ten stalls, and nine of them have no customers. Everyone is waiting for one baker who was on television. Opening ten more stalls won’t shorten that line by a single person.

That’s a [[hot key]]. Your keys may be spread perfectly over all the shards, and one of them still gets most of the visits.`,
        bars(
          'Shard 1|Shard 2|Shard 3|Shard 4',
          [6, 5, 82, 7],
          'Share of reads, with a quarter of the keys on each shard',
          '%',
          100,
        ),
      ),
      page(
        'Popularity isn’t fair',
        `This isn’t bad luck. On most sites, a few items get most of the attention: one song, one product, one news story. The second is far less popular than the first, and the tail is endless.

Look at a typical list. The rule of thumb is that number ten gets about a tenth of the visits of number one.`,
        dial(
          'Place in the ranking',
          '*1|2|5|10|100',
          (n) =>
            `The number {} video gets about **${(1000000 / n).toLocaleString('en-US')}** views a day.`,
        ),
      ),
    ],
    [
      page(
        'More of the same baker',
        `For *reading*, the cure is copies. Put the famous item in a cache close to the readers, or keep it on several machines. The question is always the same: may the copy be a few seconds old?

For the profile of a celebrity, sure. One second of caching turns a million requests into one per server.`,
        lengths(
          'No copies:1000|Four copies:250|Cached for 1 s:1',
          'reads per second and machine',
          'The key is as popular as before. It just doesn’t land on one machine anymore.',
        ),
      ),
      page(
        'When everyone writes',
        `Hot *writes* are harder. A million likes on one photo all want to change the same number. Copies don’t help, because each of them needs every change.

Split the number instead. Keep twenty counters, let each like pick one at random, and add them up when somebody asks for the total.`,
        dial(
          'Counters',
          [1, 50, 20],
          (n) =>
            `With {} ${n === 1 ? 'counter' : 'counters'}, 10,000 likes per second mean **${Math.round(10000 / n).toLocaleString('en-US')}** writes each. A reader has to add up ${n} ${n === 1 ? 'number' : 'numbers'}.`,
        ),
      ),
    ],
    [
      page(
        'Find it before it finds you',
        `Hot keys often come out of nowhere. A photo goes viral at three in the morning. Systems that handle this well *measure* it: each server counts its most popular keys and reports the ones that stick out.

Then the extra copies can appear by themselves and vanish again when the excitement is over.`,
        lines('Key 8812:2 2 3 60 95 90 40 5|Normal key:2 2 2 2 2 2 2 2', 'Hours', 'Reads'),
      ),
    ],
    [
      'A shard decides where a key lives. Now think about a single key that everyone wants. Does cutting the data into more pieces cut that key?',
      'With perfect balancing, the reads are divided evenly between the copies. Find the smallest number that keeps each copy at 250 or below.',
    ],
    [
      'Adding shards doesn’t help when nearly all requests want the same key.',
      'Copies of a hot key share its reads, and you need enough of them to stay below each one’s limit.',
    ],
  ),
  lesson(
    [
      page(
        'Sorting a library',
        `You can shelve books by author, by topic or by size. Each is a perfectly good order. But if visitors always ask *what do you have by this author?*, two of the three will have them running through the whole building.

The [[shard key]] is the shelf order of your data. Choose it for the visitors, not for the shelves.`,
        versus(
          'By author: One shelf per question; Fast',
          'By size: Neat to look at; Every question visits every shelf',
        ),
      ),
      page(
        'Three questions to ask a key',
        `Before you settle on a key, test it. A good one passes all three.

There’s hardly ever a perfect one. Usually you choose the key that makes the *most common* question cheap.`,
        tiles(
          'Many values?=Country has 200 values. Customer ID has millions, so it spreads better.|Even load?=The date sends all of today’s work to one place.|In every query?=If the query doesn’t contain the key, every shard has to look.',
        ),
      ),
    ],
    [
      page(
        'Keep together what belongs together',
        `An order has items, a payment and an address. If they all share the customer’s ID as the key, they live on one machine. You can read them in one trip, and you can change them in one simple [[transaction]].

If they’re spread out, even a small change needs several machines to agree. That’s slow and complicated, as you’ll see in a later unit.`,
        compare(
          'Same key=Order, items and payment are neighbors. One visit.',
          'Different keys=Three visits, and three chances for something to fail.',
          strip('Shard 1|Shard 2|Shard 3', [1], '|order, items, payment|'),
          strip('Shard 1|Shard 2|Shard 3', [0, 1, 2], 'order|items|payment'),
        ),
      ),
      page(
        'The other question',
        `Sooner or later somebody asks a question that doesn’t fit your key. *Which customers bought this book?* The data is sorted by customer, not by book.

You could ask all the shards. Or you could keep a [[secondary index]], a second list sorted by book. It makes this question fast and every write slower, since two places have to be updated.`,
        python(
          `shards = 50
writes_per_day = 200000
reports_per_day = 1  # try 50000

# Without an index, every report visits every shard.
without_index = reports_per_day * shards
# With one, every write has to update a second place.
with_index = writes_per_day + reports_per_day

print("extra work without:", without_index, " with:", with_index)
print("ask all" if without_index < with_index else "build the index")`,
          'Ask it all day: set `reports_per_day` to `50000`.',
          'reports_per_day = 1 ~> reports_per_day = 50000',
          'build the index',
        ),
      ),
    ],
    [
      page(
        'Changing your mind is expensive',
        `You can change nearly everything about a system later. The shard key is one of the hardest things. Changing it means moving *all* the data while people keep using it.

So take your time with this one. Write down the ten most common questions, and check each candidate against the list. It’s an afternoon that can save you a year.`,
        steps('List the common questions|Try each key on them|Check for hot values|Then decide'),
      ),
    ],
    [
      '',
      'The router knows a shard only if the query contains the customer ID. Check each query for that one thing.',
    ],
    [
      'A good shard key spreads the load and keeps together what is asked for together.',
      'A query can go straight to one shard only if it contains the shard key.',
    ],
    'Spreads the load, and each customer stays together.|There’s only one value, so one shard.|All of today’s orders land in one place.|Even, but one customer’s orders are everywhere.',
  ),
  lesson(
    [
      page(
        'Two checkout lines',
        `There are 12 people in your line and 4 in the next. How many should switch? If 8 walk over, the next line has 12, and you’ve just moved the problem. If 4 walk over, both have 8.

That’s [[rebalancing]]. The gap closes from both sides at once.`,
        dial(
          'People who switch',
          [0, 8, 2],
          (n) =>
            `If {} ${n === 1 ? 'person switches' : 'people switch'}, the lines are **${12 - n}** and **${4 + n}** long.`,
          (n) => bars('Your line|Next line', [12 - n, 4 + n], 'People waiting', '', 12),
        ),
      ),
      page(
        'Moving isn’t free',
        `Every record that moves has to be read, sent and written, on machines that are busy already. It’s like renovating a shop during opening hours.

So rebalance rarely, and move as little as you can. Two shards at 52% and 48% are fine the way they are.`,
        table('MB per second,Time for 500 GB/10,14 hours/50,3 hours/200,42 minutes/1000,8 minutes'),
      ),
    ],
    [
      page(
        'Even in what?',
        `Two shards have 50 keys each. Balanced? Not if one of them has all the popular ones. Not if one stores photos and the other stores names.

Before you move anything, decide what you’re balancing. Often it’s requests per second, and sometimes it’s disk space.`,
        choose('keys|gigabytes|requests', [
          'Measured in {}, shards A and B are at 50 and 50. **Balanced.**',
          'Measured in {}, they’re at 900 and 100. **A is full.**',
          'Measured in {}, they’re at 200 and 4,000 per second. **B is overloaded.**',
        ]),
      ),
      page(
        'Should a machine decide?',
        `You can let the system rebalance on its own. That’s convenient, and now and then it’s dangerous. Suppose a shard is slow because its machine is struggling. The system sees a slow shard and starts moving data *away* from it, which gives the struggling machine even more to do.

Many teams let the software make a proposal and let a person press the button.`,
        loop('A machine is slow|The system moves data off it|Moving is extra work|It gets even slower'),
      ),
    ],
    [],
    [
      '',
      'Add both shards and halve the total to see where each should end up. The larger one gives away the difference.',
    ],
    [
      'Moving a key helps twice, so the number to move is half of the gap.',
      'The fewest moves come from sending exactly what each side needs and nothing more.',
    ],
  ),
  lesson(
    [
      page(
        'Seats around a table',
        `Picture a round table with the numbers of a clock. Three waiters stand around it, and each serves the guests *up to* their own position, clockwise from the last one.

If a fourth waiter steps in, only one of the three gets a smaller section. The other two don’t even look up.`,
        loop('Server at 10|Keys up to 40|Server at 40|Keys up to 75|Server at 75|Keys up to 10'),
      ),
      page(
        'Hash the servers, too',
        `In [[consistent hashing]], both the keys and the servers are placed on the ring by a hash function. To find a key’s owner, start at the key and walk clockwise until you meet a server.

At the end of the ring, you simply continue at the beginning. It’s a circle, so nobody is the last one.`,
        dial(
          'Position of the key',
          [0, 95, 50, 5],
          (n) =>
            `Servers stand at 20, 55 and 80. A key at {} belongs to the server at **${n <= 20 ? 20 : n <= 55 ? 55 : n <= 80 ? 80 : 20}**${n > 80 ? ', once around the corner' : ''}.`,
        ),
      ),
    ],
    [
      page(
        'What moves when a server joins',
        `Compare it with the remainder method. There, one more server reshuffled nearly everything. On the ring, the newcomer takes a part of *one* neighbor’s stretch.

The more servers you have, the bigger the difference.`,
        bars('Remainder|Ring', [90, 10], 'Share of keys that move when 9 servers become 10', '%', 100),
      ),
      page(
        'And when one leaves',
        `If a server dies, its stretch goes to the next one clockwise. Nothing else changes, and nobody has to work out a new plan. Tap a server on the ring to take it away.

There's a flaw, though. Look at the bar below the ring. The unlucky neighbor suddenly has much more to do, while the others are as relaxed as before. Keep that in mind for the next lesson.`,
        sim(
          'ring',
          { servers: 4, copies: 1 },
          'Take one server away. Who gets its keys, and who gets nothing?',
          'servers<=3',
        ),
      ),
    ],
    [
      page(
        'Where you’ll meet it',
        `The idea comes from the 1990s, when it was invented for web caches. If a cache joined or left, most of the pages should stay where they were. Today, it’s in many databases, in load balancers and in the networks that deliver videos.

Whenever servers come and go and you’d rather not move everything, look for a ring.`,
        table(
          'Used in,So that/Web caches,Most pages stay cached/Databases,Few records have to move/Chat servers,Few users get reconnected',
        ),
      ),
    ],
    [
      '',
      'The new server at 35 takes over a stretch that ends at 35 and starts just after the previous server. Which keys lie in there?',
    ],
    [
      'Each key belongs to the next server clockwise, and after the last position you start over.',
      'A new server takes keys from a single neighbor, and everyone else keeps what they have.',
    ],
    'The next stop after 20 is 40.|The next stop after 60 is 75.|Past the end, so it wraps around to 10.',
  ),
  lesson(
    [
      page(
        'Random isn’t even',
        `Throw three darts at a ring. Will they divide it into three equal parts? Almost never. One stretch will be long and one short, and the server at the end of the long one has a bad life.

With only a few positions, chance is unfair. With many, it evens out.`,
        bars('A|B|C', [58, 13, 29], 'Share of the ring with one random position each', '%', 100),
      ),
      page(
        'Many small positions',
        `Four servers with one place each share this ring rather badly. One of them has nearly half of the keys. So give every machine not one position but many. Each of these is a [[virtual node]].

A machine now owns many small stretches, spread all over the ring. Long and short pieces cancel out, so the shares get closer to a quarter each. It never gets perfect, and it doesn't have to.`,
        sim(
          'ring',
          { servers: 4, copies: 1 },
          'Give the servers more places until the busiest one has at most 31% of the keys.',
          'most<=31 servers>=4',
        ),
      ),
    ],
    [
      page(
        'Sharing the grief',
        `Remember the unlucky neighbor who inherited everything from a dead server? With many small pieces, each piece goes to a *different* neighbor. So the whole team carries the extra work together.

It works the other way as well. A new machine gets a bit from everyone, and nobody has to send a mountain of data.`,
        dial(
          'Servers',
          [3, 20, 6],
          (n) =>
            `One of {} servers dies. With one piece each, one neighbor gets **100% more** work. With many pieces, everyone gets **${Math.round(100 / (n - 1))}% more**.`,
        ),
      ),
      page(
        'Strong and weak machines',
        `Not all machines are equal. If one has twice the memory, give it twice as many pieces, and it gets about twice the keys. No extra rule is needed.

What this can’t fix is a single hot key. It sits in one piece, and that piece has one owner.`,
        bars('Old server|Newer|Newest', [100, 200, 400], 'Small positions on the ring', '', 400),
      ),
    ],
    [
      page(
        'Fixed pieces are simpler still',
        `Some systems skip the random ring. They cut the data into a fixed number of pieces on day one, say 1,024, and never change that number. A table says which machine holds which piece.

To add a machine, you hand it some of the pieces. It’s the same idea with less magic.`,
        strip('A|A|B|B|C|C|D|D', [6, 7], '||||||new|new'),
      ),
    ],
    [
      'With one position per machine, a newcomer takes everything from a single neighbor. What changes when each machine has many small pieces?',
      'Divide the ranges by the number of machines. That’s how many C should end up with.',
    ],
    [
      'Many small pieces per machine let a newcomer take a little from everyone.',
      'An equal share is the total number of ranges divided by the number of machines.',
    ],
  ),
  lesson(
    [
      page(
        'Moving house with the lights on',
        `You want to move a shard to another machine. If you could switch everything off for a day, it would be easy. You can’t. People keep buying, and every purchase changes the data that you’ve just copied.

So the copy is old from the first second. The trick is to make it *less* old until the rest is tiny.`,
        story(
          'Copy=Take a snapshot. It takes an hour, and meanwhile 9,000 changes come in.|Catch up=Send those 9,000. That takes a minute, and 150 new ones arrive.|Again=Send the 150. One second later there are 3 left.|Switch=Pause for a moment, send the last 3 and hand over.',
        ),
      ),
      page(
        'Two sources, one truth',
        `A move combines two things you know. A [[snapshot]] is the data as it was at one moment. The [[log]] is everything that changed since then. Together, they give you the present.

You only have to be careful about the seam. The log must start exactly where the snapshot ends.`,
        python(
          `snapshot_ends_at = 500
log_starts_at = 510  # try 501

# The first change in the log has to follow the snapshot directly.
gap = log_starts_at - snapshot_ends_at - 1
print("changes lost:", max(gap, 0))
if gap > 0:
    print("numbers", snapshot_ends_at + 1, "to", log_starts_at - 1)`,
          'Start the log in time: set `log_starts_at` to `501`.',
          'log_starts_at = 510 ~> log_starts_at = 501',
          'changes lost: 0',
        ),
      ),
    ],
    [
      page(
        'Nobody may write to both',
        `The dangerous moment is the [[cutover]]. If the old owner accepts one last write after the final copy was made, that write is gone. If both accept writes, you have two truths.

So the old owner has to be stopped *for certain* before the new one starts. That’s called [[fencing]]. A polite request isn’t enough, since the message could get lost.`,
        compare(
          'Without a fence=A didn’t get the message and keeps accepting orders. They disappear.',
          'With a fence=A’s permission has expired. It refuses, and the client asks B.',
          lanes('Client|A (old)|B (new)', '0>1 Order|1 Saved here|2 Never sees it'),
          lanes('Client|A (old)|B (new)', '0>1 Order|1>0 Not mine|0>2 Order'),
        ),
      ),
      page(
        'Keep a way back',
        `Don’t delete the old copy on the same day. Let the new machine work for a while, compare the two, and keep the option of going back.

It feels wasteful for a week. Then one day it saves you.`,
        steps('Copy|Catch up|Stop the old owner|Switch|Compare|Delete the old copy'),
      ),
    ],
    [],
    [
      'The copy was taken while people kept writing. What does B lack, and what could go wrong if A goes on accepting writes?',
      'Copy first, then stop the old owner for a moment, then let the new one catch up. The switch comes last.',
    ],
    [
      'A copy is ready only after it has caught up and the old owner has stopped.',
      'Stopping writes gives the copy a fixed end to catch up to before the switch.',
    ],
  ),
]
