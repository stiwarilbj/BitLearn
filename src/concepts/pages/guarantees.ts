import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  choose,
  compare,
  dial,
  flip,
  lanes,
  lengths,
  lesson,
  links,
  note,
  page,
  ruler,
  runs,
  sim,
  stack,
  steps,
  strip,
  table,
  tiles,
  venn,
  versus,
  walk,
} from '../../read/model.ts'

export const guarantees = [
  lesson(
    [
      page(
        'No answer to your letter',
        `You write to a friend: *can I come on Saturday?* A week goes by, and there’s no answer. Did the letter get lost? Did they answer, and *that* letter got lost? Are they on vacation?

You can’t tell from the silence. A [[timeout]] is the same thing. It’s not an answer. It’s only the moment at which you gave up waiting.`,
        lanes('You|Friend', '0>1x Can I come?|0>1 Can I come?|1>0x Sure!|0 Nothing'),
      ),
      page(
        'Three stories, one silence',
        `Tap through them. In each one, you hear the same thing.

In the first one, you’d have to send it again. In the second and third, that could make it happen twice.`,
        choose(
          'request|answer|time',
          [
            'The {} got lost. **Nothing** has happened.',
            'The {} got lost. It’s **all done**, and you don’t know.',
            'It just takes a long {}. It’ll be done **in a minute**.',
          ],
          (i) =>
            lanes(
              'You|Server',
              ['0>1x Pay $20', '0>1 Pay $20|1 Done|1>0x OK', '0>1 Pay $20|0 Gives up|1 Done'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'So what do you do?',
        `Asking again might be dangerous. Not asking could be wrong, too.

You know this trick already, from the unit on transactions. It’s going to come up a third time.`,
        python(
          `then = "ask again"  # with the same number, try "give up"

# Only one of them ends with an answer.
print("you know for sure" if then == "ask again"
      else "nobody knows if it was paid")`,
          'Do nothing: `then = "give up"`.',
          'then = "ask again" ~> then = "give up"',
          'nobody knows',
        ),
      ),
      page(
        'How long should you wait?',
        `Too short, and you give up although the answer’s on its way. Too long, and your user stares at a blank page.

A good value comes from measuring: if 99% of answers are there within 300 ms, then 500 is reasonable. Not 30 seconds, which is the default in many libraries. If you’re asked for a number, say *how you’d find it*. That’s better than any number.`,
        ruler('50:usual|300:99 percent|500:give up', 'ms', false),
      ),
    ],
    [],
    [
      'A timeout tells you that you stopped waiting. It doesn’t tell you what the server did. Which sentences are about *you*, and which ones claim to know something about the *server*?',
      'There was silence. Which of these stories would sound exactly like that from the outside, for all you know?',
    ],
    [
      'You know when you stopped waiting. Everything else is a guess.',
      'Several very different stories sound the same: like nothing.',
    ],
    'That’s exactly what a timeout means.|That’s possible, so don’t rule it out.|You can’t know that.|It may just be slow.',
  ),
  lesson(
    [
      page(
        '“I just changed that!”',
        `You change your profile picture and reload the page. The old one’s back. You upload it again. Reload. Now it’s there. You think: *what a buggy site.*

Nothing’s broken. You wrote to the main copy and read from another one, and that one was a little behind. This [[replication lag]] is usually only a few milliseconds. But it’s *your* change, so you’re the one person who notices.`,
        lanes('You|Primary|Replica', '0>1 New picture|0>2 Show my page|2>0 Old picture|1>2 New picture'),
      ),
      page(
        'Why read from a copy at all?',
        `Most apps read a hundred times as often as they write.

So you want to keep the copies. You only need to take better care of those who’ve just changed something.`,
        flip(
          'Everything at the primary=**Always right.** But one machine has to do it all.',
          'Read from copies=The work’s **spread out**. But some answers are a little old.',
          bars('Primary', [100], 'Load', '', 100),
          bars('Primary|Copy 1|Copy 2|Copy 3', [10, 30, 30, 30], 'Load', '', 100),
        ),
      ),
    ],
    [
      page(
        'How to see your own changes',
        `Only *you* have to see your change immediately. Everyone else can easily wait for a second.

The first one is the most common. It’s simple, and it’s almost always enough.`,
        tiles(
          'After writing, read at the source=For a few seconds, you get **your answers from the primary**.|Remember the version=“I’ve seen version 7.” A copy that’s older **has to pass**.|Always the same copy=At least you’ll never go **backward in time**.',
        ),
      ),
      page(
        'The strange jump back',
        `There’s a second effect, and it’s even more confusing. You reload and see a new comment. You reload again, and it’s gone. A third time: it’s back.

You’ve been sent to different copies, one of which is further behind. The guarantee against it is called *monotonic reads*: what you’ve seen once doesn’t disappear again. If you name both, *read your own writes* and *monotonic reads*, you’ve covered the topic.`,
        runs('Your view:new old new|Copy asked:A B A'),
      ),
    ],
    [],
    [
      'If you write to one copy and read from another, you may be faster than the replication. How much of the 120 ms is already over when you reload?',
      'You know which version your own change has. How new does the copy have to be that you read from?',
    ],
    [
      'The old value is visible until the copy has caught up.',
      'Remember what you’ve written, and don’t accept anything older.',
    ],
  ),
  lesson(
    [
      page(
        'Who’s heard the news?',
        `A club has three members on its board. If you tell the news to two of them, and later ask any two, at least one of them knows it. There’s no way around it: two and two is more than three.

This is what a [[quorum]] is based on. You don’t need everyone. You just need *enough*, so that both groups can’t miss each other.`,
        venn('told', '1', 'asked', 'lbr'),
      ),
      page(
        'The one formula',
        `*W + R > N.* W is how many copies store it, R is how many you ask, and N is how many there are. Here, there are three copies, one stores it at once, and you ask two. Write and read a few times. Sooner or later, you get an old value.

As soon as the sum's larger than three, the two groups can't miss each other. At least one copy is in both, and it knows the latest version. The rest of the quorum is just there in case something fails.`,
        sim(
          'quorum',
          { n: 3, w: 1, r: 2 },
          'Find the smallest W that always works, and prove it with three writes and three reads.',
          'n=3 w=2 r=2 old=0 writes>=3 reads>=3',
        ),
      ),
    ],
    [
      page(
        'What do you gain from it?',
        `Every combination has something it’s good at. Which copy may fail without anyone noticing?

The middle one is the most popular. It survives the loss of one machine, whether you read or write.`,
        choose('W=3 and R=1|W=2 and R=2|W=1 and R=3', [
          'With {}, reading is quick. But if **one copy fails**, nobody can write.',
          'With {}, **one may fail**, no matter what you’re doing.',
          'With {}, writing is quick. But if **one copy fails**, nobody can read safely.',
        ]),
      ),
      page(
        'It isn’t quite perfect',
        `You’ll meet the new value. But how do you *recognize* it? You need a version number, so that you can tell which one is newer.

And two people who write at the same time can still get in each other’s way. If you claim in an interview that *W + R > N makes everything consistent*, there’ll be a follow-up question. It’s better to say: *it guarantees that I meet the latest completed write*. That’s true, and it’s modest.`,
        note('Two answers', 'Copy A: “blue”, version 4|Copy B: “green”, version 5'),
      ),
    ],
    [],
    [
      'If the write group and the read group are large enough, they have to share a member. Add up both numbers and compare them with the number of copies.',
      'Two copies have the new value. How many can you ask *without* meeting one of them?',
    ],
    [
      'If both groups together are larger than the whole, they have to overlap.',
      'One more than can miss it, and you’re safe.',
    ],
    '3 + 3 is more than 5.|4 + 2 is more than 5.|5 + 1 is more than 5.|3 + 2 is exactly 5.|2 + 2 is far too few.',
  ),
  lesson(
    [
      page(
        'Two ticket counters, one phone line',
        `There are two counters for the same theater. For each sale, they call each other. Then the line’s cut. A customer’s standing at each counter and wants the last seat.

They can both say *sorry, I can’t sell right now*. Or both sell, and there’ll be trouble tonight. There’s no third option. A [[partition]] forces you to choose.`,
        links('Counter A|Counter B', 'Last seat', '0>0|1>0'),
      ),
      page(
        'Which one would you take?',
        `It isn’t a question of right or wrong. It’s a question of what’s worse.

You don’t even have to choose the same thing for the whole system. The shopping cart may be generous, and the payment strict.`,
        tiles(
          'Bank account=Better **no answer** than a wrong one.|Likes on a photo=Better **a wrong number** than an error.|Shopping cart=Better **keep going**. Merge the two later.|Last concert ticket=Better **stop** than sell it twice.',
        ),
      ),
    ],
    [
      page(
        '“Pick two of three”',
        `You’ll hear the CAP theorem explained like that. But is it a good description?

So the honest version is: *when the network’s split, do you want to be right, or do you want to answer?*`,
        python(
          `cut = True  # is the connection broken? try False

# You only have to choose while it's broken.
print("you get:", "either always right or always an answer"
      if cut else "both, always right and always an answer")`,
          'Let the network work: set `cut` to `False`.',
          'cut = True ~> cut = False',
          'both',
        ),
      ),
      page(
        'Why an odd number?',
        `With five machines, one side has at least three, so it can go on. With four, it can be two against two, and *everyone* stands still.

And: four machines survive only one failure, just as three do. So the fourth costs money and brings you nothing. That’s why you’ll see 3, 5 or 7 almost everywhere. It’s a quick question with a quick answer.`,
        table('Machines,Majority,May fail/three,two,one/four,three,one/five,three,two'),
      ),
    ],
    [],
    [
      'Both sides sell the same seat, and neither knows about the other. Which promise can’t be kept any more?',
      'There are five votes, split into three and two. Which side can still get a majority?',
    ],
    [
      'If both sides carry on selling, they’ll contradict each other sooner or later.',
      'Only one side can have more than half. The other one has to stop.',
    ],
  ),
  lesson(
    [
      page(
        'The delivery person rings twice',
        `You’ve got a package, but the delivery person’s device froze. They don’t know whether you signed. So they come back tomorrow with the same package. If you’ve written down the number, you say: *thanks, I’ve already got that one.*

That’s [[at least once]]: rather twice than not at all. Almost every message system works that way.`,
        lanes(
          'Broker|You',
          '0>1 Message 88|1 Does the work|1>0x Got it|0>1 Message 88|1>0 Had it already',
        ),
      ),
      page(
        '“Exactly once” is a trick',
        `Every message system would love to promise it. Can’t they simply deliver each message exactly once?

If a product promises *exactly once*, somebody did this work for you. It’s in there somewhere.`,
        python(
          `post = "at most once"  # try "at least once"
check_doubles = True

# Often enough, and doubles get thrown away: that's the trick.
print("effect:", "once" if post == "at least once" and check_doubles
      else "once or never")`,
          'Deliver as often as it takes, and check for doubles: `"at least once"`.',
          'post = "at most once" ~> post = "at least once"',
          '/effect: once$/',
        ),
      ),
    ],
    [
      page(
        'What if the order’s wrong?',
        `You tell the broker that you’re done *before* you’ve done the work. What happens in a crash?

It’s only a matter of two lines being swapped. But one of them loses orders.`,
        compare(
          'Confirm first=Then you crash. The message is ticked off, **and nothing’s been done**.',
          'Work first=Then you crash. The message **comes again**, and your note catches it.',
          strip('confirm|crash|work', [1]),
          strip('work|crash|again|skip', [1]),
        ),
      ),
      page(
        'How long do you keep the note?',
        `You can’t remember every number forever. The table would keep on growing.

So think about how long a message can still turn up again. If the broker repeats things for up to seven days, keep the numbers for eight. If you mention that without being asked, you’ve thought about running it, and not only about building it. That’s the difference between a good answer and a very good one.`,
        note('Done already', '88: today|87: today|61: 6 days ago|12: 9 days ago, delete'),
      ),
    ],
    [],
    [
      'A message may be delivered twice. Your job is to make sure that the second time does nothing. When is it safe to tell the broker that you’re done?',
      'What has to be in one transaction, so that a crash can’t separate them? And what comes only afterward?',
    ],
    [
      'First remember, act, and save both. Only then say that you’re done.',
      'If the note and the effect are saved together, repeating is harmless.',
    ],
    'From here on, it’s all or nothing.|It’s already there? Then you’re done.|Only the first time.|Neither is there without the other.|If it crashes before this, it comes again.',
  ),
  lesson(
    [
      page(
        'The encyclopedia',
        `A library has an encyclopedia in 24 volumes. Two people can share it if one takes A to L and the other M to Z. That’s splitting: a [[shard]] for each.

Or you buy a second complete set. Then a hundred people can look things up at once, and if one set burns down, there’s another. That’s copying: a [[replica]].`,
        versus('Splitting: A to L; M to Z', 'Copying: A to Z; A to Z again'),
      ),
      page(
        'Why copies don’t help with writing',
        `If there’s a new edition, it has to go into *every* copy. So more copies mean more work.

It’s one of the most common mistakes in design interviews: *we’ll just add replicas*, although the problem is the writing.`,
        dial(
          'Copies',
          [1, 5, 2],
          (n) =>
            'With {} cop' +
            (n > 1 ? 'ies' : 'y') +
            ', 100 changes mean **' +
            100 * n +
            '** writes, and each machine still has to do **all 100**.',
          (n) =>
            bars(
              ['A', 'B', 'C', 'D', 'E']
                .slice(0, n)
                .map((x) => 'Machine ' + x)
                .join('|'),
              Array(n).fill(100),
              'Writes for each machine',
              '',
              100,
            ),
        ),
      ),
    ],
    [
      page(
        'By what do you split?',
        `You split the users by their first letter. What could go wrong?

Choosing the key is the most important decision in sharding. It’s also very hard to change afterward.`,
        python(
          `by = "country"  # try "number"
customers = ["US"] * 70 + ["FR"] * 20 + ["IS"] * 10

counts = {}
for n, country in enumerate(customers):
    # Numbers are spread evenly, countries never are.
    part = country if by == "country" else n % 4
    counts[part] = counts.get(part, 0) + 1
print("largest part:", max(counts.values()), "of 100")`,
          'Split by the customer’s number: `by = "number"`.',
          'by = "country" ~> by = "number"',
          'largest part: 25',
        ),
      ),
      page(
        'What gets difficult afterward',
        `Before you split anything, know what you’ll be giving up. A question about *one* customer remains quick. *The ten best customers of all* now means asking everyone and putting the answers together.

And a transfer between two shards isn’t a simple transaction any more. So the right order is: first a better index, then a cache, then a larger machine, then copies. Splitting comes last. That’s what experienced people say, usually with a sigh.`,
        steps('Index|Cache|A larger machine|Copies|Splitting'),
      ),
    ],
    [],
    [
      'Sharding splits the data up. Replication copies it. They solve different problems. For each one, ask: do I need *more room*, or *more copies*?',
      'The data has to fit. How large is one part if there are three of them, and is that small enough?',
    ],
    [
      'Splitting helps with size and writing, and copying with reading and failures.',
      'Divide until each part fits, with room to spare.',
    ],
    'One part fits where the whole doesn’t.|Each part takes on a share of them.|Then there’s another copy.|Every copy can answer.',
  ),
  lesson(
    [
      page(
        'The postmark from tomorrow',
        `A letter has the date June 5 on it. It reaches you on June 4. Did it travel through time? Of course not. One of you has a wrong calendar.

What you *do* know: the letter was written before you read it. This order is certain, without any clock at all. In distributed systems, you hold on to exactly that.`,
        lanes('A: 12:00:05|B: 12:00:03', '0>1 Hello|1 Received at 12:00:03'),
      ),
      page(
        'How far off are clocks?',
        `Computers compare their clocks with a time server. Still, they’re never exactly the same.

Within 10 ms, a processor carries out tens of millions of instructions. So *who was first?* can’t be answered with clocks.`,
        lengths(
          'One request:1|Good clocks:5|Badly set:1000',
          'milliseconds apart',
          'Clocks are often further apart than the events you want to sort.',
        ),
      ),
    ],
    [
      page(
        'Count instead of measuring',
        `A [[logical clock]] doesn't know what time it is. It only counts. Each event adds one. When a message arrives, the clock jumps ahead if the number on the message is larger than its own.

So the answer always has a larger number than the question. That's all it promises. It can't tell you which of two events was *really* first if neither knew about the other, and often, nobody needs to know.`,
        sim(
          'clocks',
          { kind: 'lamport', start: 'A A A B' },
          "Send a message from A to B, and then an answer back. Watch how B's clock jumps.",
          'sends>=2 top>=7',
        ),
      ),
      page(
        'Where does that matter?',
        `Someone writes a comment and someone else answers. If the servers sort by clock time, the answer could be above the question. It looks silly, but it’s harmless.

It’s worse with *the last one to write wins*. If one server’s clock is two seconds ahead, its changes always win, even the older ones. Data gets lost, and nobody notices. If you hear *we sort by timestamp*, ask: *whose clock?*`,
        note('Sorted by clock time', 'Second 3: “Yes, I agree!”|Second 5: “Is this a good idea?”'),
      ),
    ],
    [],
    [
      'The answer seems to have arrived before the question. So don’t trust the clocks. What do you know for certain, even without a clock?',
      'The larger of the two numbers wins, and then you add one. What do you need to end up at seven?',
    ],
    [
      'A message can’t arrive before it’s been sent, whatever the clock says.',
      'Take the larger one and add one: that keeps the order right.',
    ],
  ),
  lesson(
    [
      page(
        'The key card that expired',
        `You rent a car for a day. In the evening, you fall asleep at a rest stop. In the morning, someone else has the contract. You wake up and drive on, since nobody’s told you anything.

With a [[lease]], it’s the same. It expires by itself, so nobody waits forever for someone who’s crashed. But the old owner might only have been *asleep*.`,
        runs('Worker A:owns nap nap nap write|Worker B:- - owns write -', [], true),
      ),
      page(
        'How can a program fall asleep?',
        `It has no bed, but it happens all the time. What’s the longest you’d expect?

That’s why *I’ll check right before I write* isn’t enough either. The pause could come right after the check.`,
        tiles(
          'Garbage collection=Everything stands still. Usually ms, sometimes **seconds**.|A virtual machine is moved=For **a moment**, it’s nowhere.|Someone closes the laptop=**Hours**, and then it carries on as if nothing had happened.',
        ),
      ),
    ],
    [
      page(
        'The number on the ticket',
        `With each new lease, there’s a higher number. Whoever writes shows it.

This is a [[fencing token]]. The trick: it’s the *store* that remembers and checks, and nobody has to trust anyone.`,
        walk(
          'A=Gets the lease, with number **33**. And falls asleep.|B=Gets the lease, with number **34**. Writes. The store remembers 34.|A wakes up=And writes, with number 33.|Store=33 is less than 34. **Rejected.**',
        ),
      ),
      page(
        'Take this with you',
        `*How do you make sure that only one process does this?* The first answer’s usually: *with a lock in Redis*. The follow-up question: *and what if it pauses?*

Now you know where this is going. A lock across several computers is a good *hint*. For things that mustn’t go wrong, the resource itself has to check. If you say this before you’re asked, you’ve practically passed this question.`,
        stack('The lease: usually keeps others away|The token: catches the rest', 1),
      ),
    ],
    [
      page(
        'Several computers in one minute',
        `In this unit, everything comes from one sentence: *you never know what the other one’s doing.*

Next, it gets practical: how much can a system take, and what happens if it’s too much?`,
        tiles(
          'Timeout?=You know **nothing**. Ask again, with the same ID.|Quorum?=**W + R > N.**|Twice the same message?=Write down the number **together with** the effect.|An old owner wakes up?=The **store** checks the number.',
        ),
      ),
    ],
    [
      'The old owner doesn’t know that their time’s up. So don’t rely on *them*. Who else could notice?',
      'The store has already seen number 9. Which numbers can only come from someone who’s too late?',
    ],
    [
      'The one who’s being written to has to check, not the one who writes.',
      'Everything below the highest number is from yesterday.',
    ],
  ),
]
