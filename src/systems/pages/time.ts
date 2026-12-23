import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  cloud,
  code,
  compare,
  dial,
  lanes,
  lesson,
  note,
  page,
  ruler,
  sim,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

const grow =
  (who: string, s: string, more = 1) =>
  (i: number) =>
    lanes(
      who,
      s
        .split('|')
        .slice(0, i + more)
        .join('|'),
    )
export const time = [
  lesson(
    [
      page(
        'What time is it, exactly?',
        `Look at the clocks in a kitchen. The oven says 7:02, the microwave says 6:59, and your phone says 7:01. None of them is broken. They were set at different times, and they run at slightly different speeds.

Servers have the same problem. The difference between two clocks at one moment is called [[clock skew]].`,
        note('Kitchen, right now', 'Oven: 7:02|Microwave: 6:59|Phone: 7:01'),
      ),
      page(
        'Good clocks drift apart',
        `A computer keeps time with a small crystal. A typical one is off by some 20 seconds in a million. It sounds tiny. It adds up.

That slow slide is called [[drift]]. It means that setting the clocks once is never enough.`,
        dial(
          'Days without a correction',
          [1, 60, 7],
          (n) =>
            `After {} ${n === 1 ? 'day' : 'days'}, a clock that’s off by 20 seconds in a million is wrong by **${fmt(1.728 * n)} seconds**.`,
        ),
      ),
    ],
    [
      page(
        'Asking a better clock',
        `Computers ask a time server now and then, usually through [[NTP]]. But the answer takes time to travel, so it’s already old when it arrives. How old?

The client can measure the whole round trip. Then it assumes that both directions took equally long. If they didn’t, there’s an error left, and nobody can see it.`,
        walk(
          'Ask=The client asks at 10.000 on its own clock.|Answer=The server says: it’s 14.020.|Arrive=The reply arrives at 10.040 on the client’s clock.|Estimate=40 ms in total, so about 20 ms back. The time is now 14.040.',
          grow('Client|Time server', '0 Shows 10.000|0>1 What time is it?|1>0 It’s 14.020|0 Now 14.040'),
        ),
      ),
      page(
        'Clocks can jump back',
        `If your clock is ahead, the correction moves it *backward*. Suddenly it’s 11:59 again, a moment after 12:00. A program that measured a duration across that moment might find that a task took minus thirty seconds.

That’s why computers have a second clock. It says nothing about the time of day, it only counts upward, and it’s the right one for measuring how long something took.`,
        versus(
          'Wall clock: What time is it?; Can jump back; For people',
          'Monotonic clock: How long did it take?; Only goes up; For timers',
        ),
      ),
    ],
    [
      page(
        'When a wrong clock loses data',
        `Some databases settle conflicts by keeping the change with the later time. It sounds fair until one clock runs fast.

From then on, that server wins every argument, including the ones it should have lost. No error is ever reported.`,
        python(
          `a_ahead = 5  # seconds that A's clock is fast, try -5

saves = [("Ben", 100 + a_ahead),  # saved first, on A
         ("Cleo", 102)]  # saved two seconds later, on B
for name, stamp in saves:
    print(name, "has stamp", stamp)

# "The latest stamp wins" sounds fair.
print("kept:", max(saves, key=lambda s: s[1])[0])`,
          'Reverse it: let B run fast instead. Set `a_ahead` to `-5`.',
          'a_ahead = 5 ~> a_ahead = -5',
          'kept: Cleo',
        ),
      ),
    ],
    [
      '',
      'Both clocks were read at the same instant, so their difference is the error. How much does B have to add to catch up?',
    ],
    [
      'A message can’t arrive before it was sent, so a log that says otherwise has a wrong clock.',
      'The offset between two clocks is the difference in what they show at the same instant.',
    ],
    'A sends, and its own clock is our reference.|Received two seconds before it was sent.|After its own receive, so B is consistent with itself.|Later than its own send at A.',
  ),
  lesson(
    [
      page(
        'Detectives don’t need clocks',
        `There’s flour on the kitchen floor and there are footprints *in* the flour. You know what came first. Nobody had to look at a clock. The second thing couldn’t have happened without the first.

In a distributed system, a message plays the part of the flour. If it was received, it had been sent.`,
        steps('Flour is spilled|Someone walks through it|You find footprints'),
      ),
      page(
        'Three simple rules',
        `We say that one event [[happens before]] another in just three cases.

If none of the three gives you a connection, then there’s no order. Not an unknown one. There just isn’t any.`,
        tiles(
          'Same machine=Whatever a machine did earlier comes first.|Message=Sending a message comes before receiving it.|Chain=If A comes before B, and B before C, then A comes before C.',
        ),
      ),
    ],
    [
      page(
        'Follow the arrows',
        `Here's a small story. Leo works at A, Mia at B, and Noah at C. Leo books a table and tells Mia. So far, nothing that happened at A can have influenced C. No path of arrows leads there.

Send one message from Mia to Noah, and the path exists. Leo's booking *could* now be the cause of what Noah does. You can check that by following arrows and never going back in time, and no clock was involved.`,
        sim(
          'clocks',
          { kind: 'vector', start: 'A A>B C' },
          'Send a message from B to C. Then tap the first event on A and the last one on C.',
          'sends>=2',
        ),
      ),
      page(
        '“Could have” is enough',
        `*Happens before* doesn’t claim that the first event caused the second. Leo’s booking didn’t make Noah spill his coffee afterward. It only says that information *could* have flowed from one to the other.

That’s the safe way to look at it. If there’s a path, treat it as a possible cause. If there’s none, you can be sure that there was no influence.`,
        versus(
          'There’s a path: A possible cause; Treat it as one',
          'There’s no path: No influence; You can be sure',
        ),
      ),
    ],
    [
      page(
        'Why it’s useful',
        `Think of a chat. A question and its answer reach your phone through different servers, and the answer arrives first. Without any order, you’d read *Yes!* and wonder what it’s about.

If each message says what it depends on, your phone can hold the answer back for a moment.`,
        compare(
          'By arrival=The answer is shown before its question.',
          'By cause=The phone waits until the question is there, then shows both.',
          talk('Mia: Yes!|Leo: Dinner at 7?'),
          talk('Leo: Dinner at 7?|Mia: Yes!'),
        ),
      ),
    ],
    [
      '',
      'Something can only be received after it was sent, and B can only answer what it has seen. Start with the one event that needs nothing else.',
    ],
    [
      'Order within a machine plus the arrows between machines gives you a sequence without any clock.',
      'When every step depends on the one before, only one order is possible.',
    ],
    'Nothing can come before the original.|It needs the photo to be sent.|B comments on what it saw.|C can only laugh at a comment that exists.',
  ),
  lesson(
    [
      page(
        'Two postcards',
        `Your aunt in Lisbon writes a postcard on Monday. Your cousin in Oslo writes one on Wednesday. Neither knows about the other. Which came first?

The calendar has an answer. But as far as *influence* goes, there isn’t one. Nothing in the second card could have been a reply to the first. We call such events [[concurrent]].`,
        lanes('Lisbon|You|Oslo', '0 Writes, Monday|2 Writes, Wednesday|0>1 Postcard|2>1 Postcard'),
      ),
      page(
        "It isn't about the same moment",
        `In everyday language, concurrent means *at the same time*. Here it means *without knowledge of each other*. Two edits made hours apart on two planes without Wi-Fi are concurrent. Two events a millisecond apart on the same machine aren't.

Tap two events to compare them. Where they stand in the picture doesn't matter, and neither does how far apart they are. Only the arrows count.`,
        sim(
          'clocks',
          { kind: 'vector', start: 'A A>B' },
          'Add events until at least six pairs know nothing of each other.',
          'together>=6',
        ),
      ),
    ],
    [
      page(
        'Any order will do',
        `If two events are concurrent, you can list them either way, and nobody can prove you wrong. That’s a kind of freedom. A system can process them in parallel or in whatever order they come in.

Trouble starts only if they touch the same thing. Then you have a [[conflict]], and somebody has to decide.`,
        versus(
          'Different things: Ana edits page 3; Ben edits page 9; Keep both',
          'Same thing: Ana edits the title; Ben edits the title; A decision is needed',
        ),
      ),
      page(
        'How many orders are there?',
        `With a few independent events, the number of possible orders grows quickly. That’s one reason why bugs in these systems are hard to reproduce. Your test saw one order. Your users will see the others.

Any dependency you add removes orders. That’s what coordination is: ruling out the ones you don’t want.`,
        dial(
          'Independent events',
          [1, 8, 4],
          (n) =>
            `{} independent ${n === 1 ? 'event' : 'events'} can happen in **${[1, 1, 2, 6, 24, 120, 720, 5040, 40320][n].toLocaleString('en-US')}** different ${n === 1 ? 'order' : 'orders'}.`,
        ),
      ),
    ],
    [],
    [
      'Two events are concurrent if neither could have known about the other. For each pair, look for a message or a shared machine that connects them.',
      'One pair has a fixed order. The third event is independent of both, so think about all the places where it may go.',
    ],
    [
      'Events are concurrent when no information could have passed between them, however far apart in time they are.',
      'An independent event can be placed anywhere without breaking the order of the others.',
    ],
    'Neither could see the other’s change.|No message passed between the shops.|Reading needs the letter to be sent.|Same machine, so one is clearly first.',
  ),
  lesson(
    [
      page(
        'Numbers instead of times',
        `Suppose you throw away the clocks. Each machine just numbers its events: 1, 2, 3. It’s simple, it never jumps back, and within one machine it gives a perfect order.

Between machines it fails, though. Machine B may be at 3 while A is at 90. When A’s message arrives, B would stamp the receipt with 4. That looks as if it had arrived long before it was sent.`,
        compare(
          'Only counting=Sent at 90, received at 4. The numbers say that the effect came first.',
          'Jumping ahead=Sent at 90, received at 91. The numbers agree with the arrow.',
          lanes('A at 90|B at 3', '0>1 Hello, 90|1 Stamps it 4'),
          lanes('A at 90|B at 3', '0>1 Hello, 90|1 Stamps it 91'),
        ),
      ),
      page(
        'The rule in two lines',
        `Leslie Lamport suggested a fix in 1978, and it fits on a napkin. Before every event, add one. When a message arrives, first jump to its number if it’s higher than yours.

That’s a [[Lamport clock]]. It never measures time. It only makes sure that every arrow points from a smaller number to a larger one.`,
        code(
          'def event(self):\n    self.t += 1\n\ndef receive(self, stamp):\n    self.t = max(self.t, stamp) + 1',
          [4],
          'One counter per machine',
        ),
      ),
    ],
    [
      page(
        'Watch it catch up',
        `A machine that's been quiet has a low number. One message from a busy machine is enough to pull it up. The gap in its numbering doesn't matter, since nobody promised that numbers are used without gaps.

Notice that it's always *one more* than the larger of the two numbers. If the message comes from somebody who's behind, it changes nothing, and the receiver just counts on.`,
        sim(
          'clocks',
          { kind: 'lamport', start: 'C A A A A' },
          'C has been quiet. Get its number up to 8 or more with a single message.',
          'top>=8 sends=1',
        ),
      ),
      page(
        'One line for everyone',
        `Sometimes you want a single list of all events, for example to decide who gets a lock first. Sort by the number. If two are equal, let the machine’s name decide.

That gives you a [[total order]], and every machine will compute the same one. For concurrent events, it’s arbitrary. But it’s arbitrary in the same way for everyone, and often that’s all you need.`,
        story(
          'Collect=Events: 5 at B, 3 at A, 5 at A, 4 at C.|By number=3 at A, 4 at C, then two with a 5.|Break the tie=5 at A comes before 5 at B, by name.|Done=3A, 4C, 5A, 5B. Everyone gets the same list.',
        ),
      ),
    ],
    [
      page(
        'It’s hiding in your database',
        `You’ll find this idea in many products under other names: a version, an epoch, a logical timestamp. Some combine it with real time, so that the numbers stay close to the clock on the wall and still respect every arrow.

The rule is always the same. *Never go back, and jump ahead when you hear a bigger number.*`,
        strip('1|2|7|8|9|15', [2, 5], 'event|event|receive|event|event|receive'),
      ),
    ],
    [
      '',
      'Do it in two moves. First the receipt, which jumps past both numbers. Then the send, which is one more event.',
    ],
    [
      'A receiver jumps past the stamp on the message, so an effect always has a larger number than its cause.',
      'Every event counts, so sending a message after receiving one adds another tick.',
    ],
  ),
  lesson(
    [
      page(
        'House numbers',
        `Number 12 comes after number 8 in the street. Did the people in number 8 build number 12? You can’t tell from the numbers. They’re in order, and that’s all they are.

It’s easy to read too much into a Lamport clock. A smaller number *may* belong to a cause. Or it may belong to a stranger.`,
        ruler('3:Ana’s stamp|8:Ben’s stamp', ''),
      ),
      page(
        'It only works in one direction',
        `If A influenced B, then A’s number is smaller. That’s guaranteed. Turn the sentence around and it falls apart: a smaller number doesn’t mean that there was any influence.

It’s like rain and wet streets. Rain always makes the street wet. A wet street may just mean that somebody washed the car.`,
        compare(
          'If there was a path=Then the first number is smaller. Always.',
          'If the first number is smaller=There may be a path, or none at all. You can’t tell.',
        ),
      ),
    ],
    [
      page(
        'What can you still say?',
        `More than you’d think, as long as you argue backward. If the numbers are equal, there was no influence. If B’s number is *larger* than A’s, then B can’t have influenced A.

So the numbers are good at saying *no* and bad at saying *yes*.`,
        choose('A: 4, B: 9|A: 9, B: 4|A: 6, B: 6', [
          'Stamps {}. B didn’t influence A. A **may** have influenced B.',
          'Stamps {}. A didn’t influence B. B **may** have influenced A.',
          'Stamps {}. **Neither** influenced the other.',
        ]),
      ),
      page(
        'Where the information goes',
        `A single number has to describe the whole past. When a machine jumps from 3 to 91, it forgets *who* pulled it there and what it already knew itself.

If you need to tell real conflicts from harmless sequences, one number isn’t enough. You need one per machine, and that’s what comes next.`,
        python(
          `had_read_it = False  # did the second person see edit 14? try True

first = 14
second = max(first, 19) + 1 if had_read_it else 20
print("stamps:", first, "and", second)

# Both stories lead to the same two numbers.
print("the truth:", "no conflict" if had_read_it else "a conflict")`,
          'Let the second person see the first edit: set `had_read_it` to `True`.',
          'had_read_it = False ~> had_read_it = True',
          'the truth: no conflict',
        ),
      ),
    ],
    [],
    [
      'These clocks guarantee one direction only: a cause always gets a smaller number than its effect. Check each claim against that rule.',
      'If one event had influenced the other, their numbers couldn’t be the same. Think about what that leaves, and about what you may still decide yourself.',
    ],
    [
      'A smaller number never belongs to an effect of a larger one, and that’s all you can conclude.',
      'Equal stamps on different machines mean there is no causal link, though you may still pick an order.',
    ],
  ),
  lesson(
    [
      page(
        'How far have you read?',
        `Three friends each write a diary and read each other’s. Ask Mia how much she knows, and she says: *all of my 5 pages, 3 of Leo’s and 7 of Noah’s*. That tells you far more than one number would.

A [[vector clock]] is that sentence as a list. It has one position per machine, and each says how many of that machine’s events you know about.`,
        note('What Mia knows', 'Leo: 3 pages|Mia: 5 pages|Noah: 7 pages'),
      ),
      page(
        'Two rules again',
        `When something happens to you, add one to *your own* entry. When a message arrives, compare its list with yours and keep the larger number in every position. Then count the arrival as your own event.

Knowledge only grows. You can’t unread a page.`,
        dial(
          'Pages of Leo that Noah has read',
          [0, 8, 6],
          (n) =>
            `Mia has read 3 of Leo’s pages. Noah has read {} and tells her everything. Now she knows **${Math.max(3, n)}** of them.`,
        ),
      ),
    ],
    [
      page(
        'Watch the lists grow',
        `Here, every machine keeps a list of three numbers, one for each of them. A and B have worked on their own so far, so A's list knows nothing about B, and B's list knows nothing about A.

After a message, the receiver knows all that the sender knew when it sent it. It takes the larger number in every position and then counts the arrival as its own event. A still knows nothing new, since no message went back.`,
        sim(
          'clocks',
          { kind: 'vector', start: 'A A B B B' },
          'Send a message from A to B, and then one back to A. Whose list knows more at the end?',
          'sends>=2',
        ),
      ),
      page(
        'The price of knowing more',
        `A Lamport stamp is one number. A vector needs one for every machine that ever wrote something. With five servers, that’s nothing. With a million phones, it’s absurd.

So real systems usually count the *servers* that accept writes and not the users. A few entries are enough then.`,
        dial(
          'Machines',
          '3|10|*100|10000',
          (n) =>
            `With {} machines and 8 bytes each, every message carries **${n * 8 < 1000 ? n * 8 + ' bytes' : (n * 8) / 1000 + ' KB'}** just for the clock.`,
        ),
      ),
    ],
    [
      page(
        'Different names, same idea',
        `A close relative is the *version vector*, which many databases use. It counts versions of one piece of data and not every event on a machine. The comparison works in the same way.

If you see something like \`{"tokyo": 4, "paris": 2}\` attached to a record, now you know what it means. This version contains four changes made in Tokyo and two made in Paris.`,
        code('{\n  "title": "Trip",\n  "version": { "tokyo": 4, "paris": 2 }\n}', [2]),
      ),
    ],
    [
      'First take the larger number in each position. Then remember that receiving a message is an event too, and that it happens at B.',
      'B merges when the message arrives, and B counts its own events. Send comes after receive, so look for the state that fits each moment.',
    ],
    [
      'Merging keeps the best knowledge from both sides, and the receiver then counts its own event.',
      'Merging and counting are separate: only the machine’s own entry goes up by one.',
    ],
  ),
  lesson(
    [
      page(
        'Who has read more?',
        `Mia has read 5 pages of Leo and 2 of Noah. Cleo has read 6 and 4. Clearly, Cleo knows everything Mia knows and more.

Now take Dan, with 7 of Leo and only 1 of Noah. Does he know more than Mia? He knows more about Leo and less about Noah. There’s no winner, and that’s the interesting case.`,
        versus(
          'Mia [5, 2] and Cleo [6, 4]: Cleo is ahead twice; Cleo came later',
          'Mia [5, 2] and Dan [7, 1]: Each is ahead once; Neither came first',
        ),
      ),
      page(
        'Three possible results',
        `Compare the lists position by position. If one is never behind, it has seen everything the other has. It’s *later*. If both are ahead somewhere, they went separate ways.

That third result is the one that a single number could never show you.`,
        choose('[3, 1]|[2, 4]|[1, 1]', [
          'Compared with [2, 1], {} is **later**: ahead in the first position, equal in the second.',
          'Compared with [2, 5], {} is **earlier**: equal in the first, behind in the second.',
          'Compared with [0, 2], {} is **neither**: ahead once and behind once.',
        ]),
      ),
    ],
    [
      page(
        'Draw it as a map',
        `Put the first number on one axis and the second on the other. From any point, everything up and to the right is *later*. Everything down and to the left is *earlier*.

The two remaining corners hold the versions that went their own way. There’s a lot of space in those corners.`,
        cloud(
          '5 5 you|7 8 later|8.4 6.4 later|3 2.4 earlier|1.6 4 earlier|2.2 8 apart|7.8 2 apart',
          [
            [5, 0, 5, 10],
            [0, 5, 10, 5],
          ],
          'Events at A',
          'Events at B',
        ),
      ),
      page(
        'What to do with a real conflict',
        `Now you know that two versions are really in conflict. The clock can’t resolve it for you. Someone or something has to [[merge]] them.

After the merge, the new version is later than *both*. Nobody has to argue about it again.`,
        story(
          'Two edits=Paris has [3, 1], Tokyo has [2, 2].|Compare=Each is ahead once. That’s a conflict.|Merge=Keep both changes. The larger entries are [3, 2].|Save=The merge is an event in Paris: [4, 2], later than both.',
        ),
      ),
    ],
    [
      page(
        'Newer isn’t the same as better',
        `Some systems skip all of this and keep the version with the later wall clock time. It’s easy, and it silently throws away one of the two edits.

For a mouse position, that’s fine. For a shopping cart, a customer loses an item. For a medical record, you’d better ask a person.`,
        table(
          'Data,When two versions meet/Mouse position,Keep the last one/Shopping cart,Keep the items of both/Legal text,Let a person decide',
        ),
      ),
    ],
    [
      'Compare the lists one position at a time. Is one of them ahead everywhere, or does each know something that the other doesn’t?',
      'Strictly after means at least as large in both positions and larger in at least one. Check both positions for every snapshot.',
    ],
    [
      'If each version knows something the other lacks, neither came first and the edits are concurrent.',
      'A vector is later only when it is ahead in some position and behind in none.',
    ],
  ),
  lesson(
    [
      page(
        'What a feed has to get right',
        `Someone writes *We got the house!* Then come forty comments and a hundred hearts from all over the world, through a dozen servers.

Your phone can’t show them in the “true” order. There isn’t one. But it can keep a simple promise: nothing appears before the thing it’s about. That promise is about [[causality]].`,
        branch('We got the house!{Congrats!{Thank you!};Where is it?{By the lake}}'),
      ),
      page(
        'Hold it back for a moment',
        `When something arrives early, the phone notices that a part of its past is missing. It has seen 0 posts from Ana, and this comment says it’s based on 1.

So it waits. As soon as the post is there, both are shown.`,
        walk(
          'Early=A comment arrives. It needs Ana’s post 1, and that isn’t here yet.|Hold=The phone keeps the comment to itself.|Post=Ana’s post 1 arrives and is shown.|Release=Now the comment has what it needs. Show it.',
          (i) =>
            strip(
              ['Comment', 'Comment', 'Post|Comment', 'Post|Comment'][i],
              [[0], [0], [1], []][i],
              ['waiting', 'waiting', 'shown|waiting', 'shown|shown'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Freedom where it’s harmless',
        `Two comments that don’t know each other can be shown in any order. So your phone and mine may show them differently, and neither is wrong.

It’s a good deal. You get order where it matters, and speed everywhere else.`,
        python(
          `phones = {"A": ["post", "heart", "comment"],
          "B": ["post", "comment", "heart"]}

for name, feed in phones.items():
    # Hearts and comments are free. The post has to come first.
    print(name + ":", "fine" if feed[0] == "post" else "wrong", feed)`,
          'Break the one rule: put `"post"` last on phone B.',
          '"B": ["post", "comment", "heart"] ~> "B": ["comment", "heart", "post"]',
          'B: wrong',
        ),
      ),
    ],
    [
      page(
        'What you have now',
        `Clocks on the wall are useful for people and dangerous for order. Messages give you an order you can trust. One counter per machine respects that order, and a list of counters can also tell you when there was none.

In the next unit, we’ll use version numbers to answer a very practical question. *Is this copy new enough for me?*`,
        note(
          'Which one do I need?',
          'Show a date: Wall clock|Measure a duration: Monotonic clock|Agree on some order: Lamport clock|Detect a conflict: Vector clock',
        ),
      ),
    ],
    [
      'Two of these events both need the post. Compare their vectors with each other: does either one contain everything the other has seen?',
      'One event has to be first and one has to be last. The two in between don’t know each other, so consider both ways around.',
    ],
    [
      'Effects of the same cause can be shown in either order if neither has seen the other.',
      'Every order that keeps causes before effects is correct, and there may be more than one.',
    ],
  ),
]
