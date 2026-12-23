import { python } from '../../run/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  labels,
  lanes,
  lengths,
  lesson,
  loop,
  machine,
  page,
  ruler,
  stack,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const consistency = [
  lesson(
    [
      page(
        'Nothing takes no time',
        `You drop a letter into a mailbox on Monday, and it’s delivered on Thursday. When was the letter “sent”? There’s no single right answer. There’s a beginning, an end, and something in between.

Requests are like that. The client asks, time passes, the reply arrives. Somewhere in between, the actual change took place, and nobody outside saw the exact moment.`,
        strip('ask|-|-|-|reply', [1, 2, 3], '0 ms||||40 ms'),
      ),
      page(
        'Before, after or at the same time',
        `Put two operations on a timeline. If one is over before the other begins, their order is clear. If they overlap, it isn’t. The system may have handled either of them first.

A list of operations with their beginnings and ends is a [[history]]. This unit asks a single question about histories: *would we accept this one?*`,
        dial(
          'Second in which your read starts',
          [0, 9, 4],
          (n) =>
            `A write runs from second 3 to 6. Your read takes 2 seconds and starts at {}. It ${n + 2 <= 3 ? 'is **over before** the write' : n >= 6 ? 'starts **after** the write' : '**overlaps** with the write'}.`,
        ),
      ),
    ],
    [
      page(
        'A model is a contract',
        `A *consistency model* says which histories a system may produce. It doesn’t say how the system is built or how fast it is. It’s a contract between the storage and the people who write programs for it.

A strict contract makes programs easy to write and the storage slow. A loose one does the opposite.`,
        labels(
          'stack',
          'Linearizable=Behaves like one copy, in step with the clock on the wall.|Sequential=One order for everyone, but it may lag behind.|Causal=Causes before effects. The rest is open.|Eventual=The copies agree some day.',
        ),
      ),
      page(
        'The smallest storage there is',
        `To keep things simple, we’ll use a [[register]]. It holds one value. You can read it and you can overwrite it. That’s all.

A user’s status, a counter or a config flag is a register. If you understand the contract for one, you understand most of the arguments people have about databases.`,
        strip('0|5|8', [2], 'start|write 5|write 8'),
      ),
    ],
    [],
    [
      '',
      'Both intervals are given. Find where they start to share time, and take the first tick that belongs to both.',
    ],
    [
      'Two operations overlap when they share some time, and only then is their order open.',
      'The overlap begins at the later start and lasts until the earlier end.',
    ],
    'Shares seconds 4 to 6.|Shares seconds 2 and 3.|Lies entirely inside the write.|Starts a second after the write is done.',
  ),
  lesson(
    [
      page(
        'One instant for each operation',
        `Picture an operation as a bar on a timeline. Now put a pin somewhere into the bar and say: *this is the moment it happened*. Do that for every operation, and then read off the pins from left to right.

If you can place the pins so that every read returns the last value written before it, the history is [[linearizable]].`,
        strip('start|-|PIN|-|end', [2]),
      ),
      page(
        'It behaves like a single copy',
        `What does this give you? A system with five copies on three continents that behaves as if there were only one. Once somebody has seen a new value, nobody will ever get the old one again.

It’s the promise you’d expect naively. That’s why programs are so easy to write on top of it, and why it’s expensive.`,
        compare(
          'One copy=Everyone looks at the same whiteboard.',
          'Five copies, linearizable=Five whiteboards, and nobody can tell.',
          machine('Ana|Ben|Cleo', 'One board', 'Always the latest'),
          machine('Ana|Ben|Cleo', 'Five boards', 'Always the latest'),
        ),
      ),
    ],
    [
      page(
        'The phone call test',
        `Here’s a good way to check. Ana saves a file, sees *saved*, and calls Ben. Ben opens the file. Does he see her change?

The phone call is invisible to the storage. No message inside the system tells it that Ben’s read comes later. A linearizable system gets it right anyway, since it respects real time.`,
        python(
          `save = (55, 60)  # started and confirmed, in seconds
ben_opens = 61  # try 58

if ben_opens > save[1]:
    print("The save was over. Ben must see the new text.")
else:
    print("Both at the same time. Old or new, either is fine.")`,
          'Read during the save: set `ben_opens` to `58`.',
          'ben_opens = 61 ~> ben_opens = 58',
          'either is fine',
        ),
      ),
      page(
        'What it costs',
        `To keep this promise, a copy can’t simply answer from its own memory. It has to make sure that nothing newer has been confirmed elsewhere. That takes at least one trip to other machines.

If those machines are on another continent, you can’t do better than the speed of light.`,
        lengths(
          'Own memory:1|Same city:3|Next country:30|Other continent:150',
          'ms',
          'A read that has to check with others takes as long as the trip to them.',
        ),
      ),
    ],
    [
      page(
        'Where you really need it',
        `Most data doesn’t need this. A few things do: who holds a lock, who’s the leader, whether a username is still free. Get those wrong, and everything built on top is wrong as well.

So it’s common to use a small, slow, strict storage for a handful of decisions, and a fast one for all the rest.`,
        versus(
          'Strict storage: Locks; Leader election; Unique names',
          'Fast storage: Feeds; Likes; Search results',
        ),
      ),
    ],
    [
      'The write is completely over when the read begins. Imagine each of them as a single instant inside its interval. Which one is first?',
      'The operations don’t overlap, so there’s only one possible order. The read returns whatever was written last before it.',
    ],
    [
      'If a write is finished before a read begins, a linearizable read must return it.',
      'Without any overlap, the order in the register is the order in real time.',
    ],
  ),
  lesson(
    [
      page(
        'Photographing a changing sign',
        `Someone is changing the letters on a cinema sign, and you take a photo while they’re at it. You might catch the old film or the new one. Both photos are honest.

A read that overlaps a write is in that position. The write is in progress, so *old* and *new* are both acceptable.`,
        compare(
          'Pin before the write=The read returns the old value.',
          'Pin after the write=The read returns the new value.',
          strip('READ|WRITE', [0], 'old|then new'),
          strip('WRITE|READ', [1], 'new|sees new'),
        ),
      ),
      page(
        'But then there’s no going back',
        `There’s a catch, and it’s the interesting part. Suppose two reads overlap the same write, one after the other. If the first one returns the *new* value, the write must have happened by then. So the second has to return the new value too.

The first reader has made the decision for everyone who comes later.`,
        choose('old|new', [
          'The first read returns the {} value. The second may still return **either**.',
          'The first read returns the {} value. The second **must** return the new one.',
        ]),
      ),
    ],
    [
      page(
        'Checking a history',
        `You can test a history like a detective. For every read, ask what its answer tells you about the order. Then see whether all these conclusions fit together.

If they contradict each other, no placement of the pins exists. The history isn’t linearizable, and you’ve found a bug.`,
        story(
          'Write=A write of 1 runs from 2 to 10.|Read A=From 3 to 5, returns 1. So the write’s pin is before 5.|Read B=From 6 to 8, returns 0. So the write’s pin is after 6.|Conflict=It can’t be both. This history isn’t linearizable.',
        ),
      ),
      page(
        'Machines do this for you',
        `Nobody checks thousands of operations by hand. There are programs that send random reads and writes to a database, cut the network cables while they’re at it, and record everything. Then they look for a valid placement of the pins.

They’ve found mistakes in many well-known databases. Most of those mistakes were in the moments *right after* something failed.`,
        loop('Send random operations|Break the network|Record the history|Look for a valid order'),
      ),
    ],
    [],
    [
      '',
      'The read returned the old value, so the write has to come after it. The write wins a tie, so tick 5 itself doesn’t work.',
    ],
    [
      'Only during an overlap may a read return either the old value or the new one.',
      'The value a read returns limits where the write can have taken place.',
    ],
    'The write hasn’t begun.|Either order is possible.|The write is finished, so it counts.',
  ),
  lesson(
    [
      page(
        'Watching a show with a delay',
        `You and a friend watch the same live match, and your friend’s stream is thirty seconds behind. You both see the same goals in the same order. Your friend just sees them later.

That’s [[sequential consistency]]. There’s one story, and everyone sees it in the same order. It just isn’t tied to the clock on the wall.`,
        lanes('Match|You|Friend', '0>1 Goal 1|0>1 Goal 2|0>2 Goal 1|0>2 Goal 2'),
      ),
      page(
        'Two rules, one of them missing',
        `There must be a single order that everyone agrees on. In it, every person’s own steps must appear in the order in which they did them. That’s all.

Compared with linearizable, there’s one thing missing: *if it’s finished before the other starts, it comes first*. That rule is gone.`,
        versus(
          'Linearizable: One order; Keeps everyone’s steps; Follows real time',
          'Sequential: One order; Keeps everyone’s steps',
        ),
      ),
    ],
    [
      page(
        'Shuffling two decks',
        `Think of each person’s steps as a small deck of cards. To build the shared order, you push the two decks together. You may interleave them as you like, but you may never swap two cards from the same deck.

Then check the reads. If some way of shuffling makes all of them right, the history is fine.`,
        story(
          'Two decks=Ann: write 1, write 2. Bob: read, read.|Try=write 1, read, write 2, read.|Check=Bob would see 1, then 2.|Another=read, read, write 1, write 2. Bob would see 0, then 0. That’s fine too.',
        ),
      ),
      page(
        'Where it surprises you',
        `The missing rule matters as soon as people talk outside the system. Ann finishes her write and calls Bob. Bob looks and sees the old value. In a sequential system, that’s allowed.

So the phone call test fails here. If your users have phones, that’s worth thinking about.`,
        python(
          `respects_clock = False  # try True
ann_done, bob_reads = 12.00, 12.05

if respects_clock and bob_reads > ann_done:
    print("Bob must see: new")
else:
    # Only the order inside each person's own steps counts.
    print("Bob may see: old or new")`,
          'Demand real time: set `respects_clock` to `True`.',
          'respects_clock = False ~> respects_clock = True',
          'Bob must see: new',
        ),
      ),
    ],
    [
      page(
        'You’ve met this before',
        `The processor in your laptop has several cores, and each keeps its own small memory. The question *in what order do the others see my writes?* comes up there too. Most processors promise even less than sequential consistency, because it lets them run faster.

So this isn’t only about data centers. It’s about any place with more than one copy.`,
        table(
          'Where,The copies/Processor,Caches of the cores/Website,Your browser and the server/Database,Replicas in several cities',
        ),
      ),
    ],
    [
      '',
      'Each person’s steps have to stay in their own order. Each read must return the last value written before it in your list.',
    ],
    [
      'Sequential consistency keeps each person’s order but doesn’t follow the clock on the wall.',
      'A read has to sit between the write it returns and the next write.',
    ],
    'In the order Ann wrote them.|He’s late, but the order is right.|Very late, and still in order.|That turns Ann’s writes around.',
  ),
  lesson(
    [
      page(
        'Half a conversation',
        `You open a group chat and read: *Oh no, I’m so sorry!* No context. Two minutes later the message above it appears: *My flight was canceled.*

The app was fast and it was confusing. It delivered an effect before its cause.`,
        talk('Ben: Oh no, I’m so sorry!|Ana: My flight was canceled.'),
      ),
      page(
        'Order only where it matters',
        `[[causal consistency]] fixes exactly this and nothing else. If one message could have influenced another, everyone sees them in that order. Messages that have nothing to do with each other may appear in any order, and in a different one for each person.

It’s the *happens before* from the last unit, turned into a promise.`,
        tiles(
          'Question and answer=Fixed order. The answer needs the question.|Two unrelated posts=No order. Show whichever arrives first.|A post and its correction=Fixed order. The author saw the first one.',
        ),
      ),
    ],
    [
      page(
        'Reading counts, too',
        `Ben never mentions Ana’s message in his reply. How does the system know that they’re connected? Because Ben *read* it before he wrote. Everything you’ve read becomes a possible cause of what you write next.

So the system attaches your reading position to your writing.`,
        walk(
          'Read=Ben reads Ana’s message 7.|Write=He writes a reply. It carries the note “needs Ana 7”.|Arrive=The reply reaches Cleo’s server, which only has Ana 6.|Wait=The reply is held until Ana 7 is there. Then both appear.',
        ),
      ),
      page(
        'The strongest promise that never has to wait',
        `Here’s why people like this model. A server can always accept your write and always answer your read from what it has, even if it’s cut off from the rest of the world. It never has to ask permission.

Promise more, for example one single order for all, and that’s no longer possible.`,
        compare(
          'Cut off, causal=Keeps working. New posts are exchanged later.',
          'Cut off, one single order=Has to stop, because it can’t know what the others are doing.',
        ),
      ),
    ],
    [
      page(
        'What it doesn’t protect',
        `Two people book the last seat at the same moment, without knowing about each other. There’s no cause and no effect between them. Causal consistency is happy with both.

If two people must not do the same thing, you need more than a good order. You need them to *agree*.`,
        lanes('Ana|Seat 4|Ben', '0>1 Book it|2>1 Book it|1 Two bookings'),
      ),
    ],
    [
      'One of these events only makes sense because of another. That pair needs an order. The rest may be spread around however it’s convenient.',
      'There’s just one rule: P before R. The weather post can go anywhere. Check each order for that rule alone.',
    ],
    [
      'Causal consistency protects cause and effect and leaves everything unrelated alone.',
      'Independent posts can appear in any position as long as no cause comes after its effect.',
    ],
  ),
  lesson(
    [
      page(
        'The village gossip',
        `News travels through a village without a newspaper. One person tells two others, they tell two more, and by the evening everybody knows. At noon, some knew and some didn’t. Nobody was in charge.

That’s [[eventual consistency]]. *If nothing new happens, everyone will know the same in the end.*`,
        branch('News{Ana{Ben;Cleo};Dan{Eve;Finn}}'),
      ),
      page(
        'It’s faster than it sounds',
        `*Eventually* sounds like weeks. In practice, it’s usually far below a second. The word only means that nobody guarantees it.

If every copy passes the news on to two others in each round, it spreads remarkably fast.`,
        dial(
          'Copies',
          '3|*100|1000|1000000',
          (n) =>
            `Among {} copies, the news needs only about **${Math.ceil(Math.log2(n))} rounds** if the number of copies that know it doubles each time.`,
        ),
      ),
    ],
    [
      page(
        'Agreeing on what?',
        `Suppose two copies accept different changes at the same time. Now they have to settle on one result, without asking each other for permission. So they need a rule that gives the same answer *everywhere*, no matter in which order the changes arrive.

A rule like *the later one wins* does that. *The one that arrived last wins* doesn’t.`,
        compare(
          'Last to arrive wins=Rome got blue, then red: red. Lima got red, then blue: blue. They never agree.',
          'Highest stamp wins=Blue has stamp 8, red has 7. Both end with blue.',
          table('Rome,Lima/red,blue'),
          table('Rome,Lima/blue,blue'),
        ),
      ),
      page(
        'Data that merges by itself',
        `Some data is built so that merging always works. A list of names that only grows is the easiest example. Put two lists together, drop the duplicates, and the result is the same whichever way you do it.

For a counter, let every server keep its own number, and add them up when someone asks.`,
        story(
          'Start=Three servers, each with its own counter: 0, 0, 0.|Offline=Rome counts 5 likes, Lima counts 3.|Exchange=Each takes the larger number for every server: 5, 3, 0.|Read=5 + 3 + 0 = 8. Everybody agrees.',
        ),
      ),
    ],
    [
      page(
        'What to ask a vendor',
        `When a product says it’s *eventually consistent*, that’s only the beginning of a conversation. How long does it usually take? What happens to conflicting changes? Do I see my own changes?

The definition doesn’t answer any of these. The documentation should.`,
        steps('How long does it usually take?|Who wins a conflict?|Do I see my own changes?'),
      ),
    ],
    [
      '',
      'Eventually has no deadline. Which of these stories end with all copies agreeing, and which one never does?',
    ],
    [
      'Eventual consistency promises agreement in the end, but no speed and no special treatment for you.',
      'Any delay fits eventual consistency as long as the copies agree in the end.',
    ],
    'This is the definition itself.|Nobody promised you the latest.|There’s no deadline.|That would be a promise of its own.',
  ),
  lesson(
    [
      page(
        'The date on the milk',
        `You don’t need milk from this morning. You need milk that isn’t too old. So there’s a date on the carton, and until then you don’t think about it.

[[bounded staleness]] is a date on data. It may be old, and there’s a limit to how old.`,
        ruler('0:Fresh|3:Still fine|5:Limit|8:Too old', 's'),
      ),
      page(
        'Between two extremes',
        `*Always the latest* is expensive. *Some time in the future* is vague. A limit gives you something in between that people can work with: *the price you see is at most ten seconds old.*

You can put that sentence in a contract. You can also build an alarm on it.`,
        stack('Always the latest|At most 10 seconds old|The copies agree some day', 1),
      ),
    ],
    [
      page(
        'How a copy knows its age',
        `A copy can’t see what it’s missing. So the leader sends a time stamp along, even when nothing has changed: *everything up to 12:00:05 is included.*

If those messages stop, the copy’s age grows every second. When it reaches the limit, the copy has to stop answering, although its data may be perfectly up to date.`,
        dial(
          'Seconds since the last stamp',
          [0, 15, 4],
          (n) =>
            `The last stamp arrived {} s ago. With a limit of 10 s, this copy ${n <= 10 ? `may answer for **${10 - n} more seconds**` : '**must refuse**'}.`,
        ),
      ),
      page(
        'Time or number of changes?',
        `You can count staleness in seconds or in versions. *At most 5 changes behind* sounds just as strict, but it means something else.

On a quiet night, five changes may cover six hours. During a sale, they’re gone in a tenth of a second.`,
        choose('a quiet night|a big sale', [
          'On {}, five changes take **6 hours**. Three seconds: no change at all.',
          'During {}, five changes take **0.1 seconds**. Three seconds: 150 changes.',
        ]),
      ),
    ],
    [],
    [
      '',
      'Eight seconds is still allowed, nine isn’t. Work out how old each snapshot is, and keep the ones within the limit.',
    ],
    [
      'A limit on age tells you exactly how long a snapshot may still be used.',
      'With an inclusive bound, a snapshot that’s exactly at the limit still counts.',
    ],
  ),
  lesson(
    [
      page(
        'Choosing a contract',
        `You now know four contracts. Which one should you choose? Start from the damage. Imagine the answer is wrong or late, and ask what it costs.

A like that shows up late costs nothing. Two people in one hospital bed is another matter.`,
        table(
          'If this goes wrong,You probably need/A like is late,Eventual/An answer without a question,Causal/A user misses their own edit,Read your writes/Two owners of one lock,Linearizable',
        ),
      ),
      page(
        'Stronger includes weaker',
        `Every history that’s fine for a strict model is also fine for the looser ones below it. The opposite isn’t true.

So if you’re unsure, the stricter one is the safe choice. You’ll pay for it in waiting time, but you won’t have to explain strange results.`,
        labels(
          'nest',
          'Eventual=Allows the most. The copies only have to agree in the end.|Causal=Also: no effect before its cause.|Sequential=Also: one order for everyone.|Linearizable=Also: in step with real time.',
        ),
      ),
    ],
    [
      page(
        'You can mix them',
        `Hardly any product uses a single contract for everything. A shop reads its catalog from a copy nearby and checks the stock strictly at the moment of purchase.

Many databases let you choose for each request. The hard part is deciding on purpose and not by accident.`,
        python(
          `check_again = True  # try False
page_shows, really_left = 3, 1  # the page reads an old copy

sold = 0
for customer in range(page_shows):
    # The strict check happens only at the checkout.
    if check_again and sold >= really_left:
        print("customer", customer + 1, "is told: sold out")
        continue
    sold += 1
print("sold", sold, end=", ")
print("had", really_left)`,
          'Sell without a second look: set `check_again` to `False`.',
          'check_again = True ~> check_again = False',
          'sold 3, had 1',
        ),
      ),
    ],
    [
      page(
        'Names can mislead',
        `Watch out for one trap. The *C* in the database term ACID means that your data obeys your own rules, for example that no balance is negative. The *C* in CAP means linearizable. Same word, two different ideas.

When somebody says *consistent*, ask them for an example of what can’t happen. You’ll quickly find out what they mean.`,
        versus(
          'C in ACID: Your rules hold; No negative balance',
          'C in CAP: Behaves like one copy; Nobody reads old values',
        ),
      ),
    ],
    [
      'Two observers disagree about the order of two unrelated posts. Which contract has nothing to say about unrelated things?',
      'Test each statement against the contract: one instant per operation, in step with real time, and as if there were a single copy.',
    ],
    [
      'Only a model without a single shared order lets two observers disagree about independent events.',
      'Linearizability is a rule about histories, and a system may refuse to answer in order to keep it.',
    ],
  ),
]
