import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  lines,
  machine,
  note,
  page,
  stack,
  story,
  strip,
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
export const streams = [
  lesson(
    [
      page(
        'Tickets on a kitchen rail',
        `In a restaurant, the waiter clips an order to a rail, and a cook takes it when they’re ready. Nobody waits for anybody. If ten orders come at once, they hang there until it’s their turn.

A [[message queue]] is that rail. The [[broker]] keeps the tickets, and [[consumers|consumer]] take them off one after another.`,
        machine('Orders come in bursts', 'The rail', 'Cooks work at a steady pace'),
      ),
      page(
        'When do you take the ticket down?',
        `A cook can take the ticket down *before* cooking or *after*. On a normal evening, it doesn’t matter. But if a cook faints in the middle, it matters a lot.

Down before, and nobody knows about the order anymore. Down after, and somebody else will cook it, perhaps for the second time.`,
        compare(
          'Down first=The cook faints. The rail is empty, and the guest waits forever.',
          'Down after=The cook faints. The ticket is still there, and a colleague starts over.',
          strip('-|15|16', [0], '14: gone|waiting|waiting'),
          strip('14|15|16', [0], 'again|waiting|waiting'),
        ),
      ),
    ],
    [
      page(
        'Messages that you may lose',
        `[[At most once|at most once]] sounds careless, and sometimes it’s the right choice. A sensor sends the temperature every second. If one reading gets lost, the next one is a second away. Sending the old one again would only get in the way.

Ask what a missing message would cost, and what a doubled one would cost.`,
        tiles(
          'Temperature reading=Losing one is fine. The next is on its way.|Order confirmation=Losing one means an angry call. Twice is only awkward.|Bank transfer=Neither is acceptable. You’ll need more than a queue.',
        ),
      ),
      page(
        'Whose job is it now?',
        `The confirmation is called an [[acknowledgment]]. It’s a handover: before it, the broker is responsible for the message. After it, the worker is.

So confirm only when you could answer for it. That’s a good rule for people, too.`,
        python(
          `taken = 100
confirmed = 100  # try 30
crashes_during = 30

# The broker sends unconfirmed jobs again. Confirmed ones are yours.
gone = confirmed - crashes_during + 1
print("gone for good:", gone)
print("sent again:", taken - confirmed)`,
          'Confirm one by one: set `confirmed` to `30`.',
          'confirmed = 100 ~> confirmed = 30',
          'gone for good: 1',
        ),
      ),
    ],
    [],
    [
      '',
      'The queue forgets a job as soon as it’s confirmed. In which order do things have to happen so that the job is confirmed and never done?',
    ],
    [
      'When you say “done” decides whether a crash loses the work or repeats it.',
      'If you confirm before you work, a crash in between loses the job for good.',
    ],
    'It’s marked as finished before it was started.|It wasn’t confirmed, so it’s handed out again.|There’s no gap for the crash to fall into.',
  ),
  lesson(
    [
      page(
        'Better twice than never',
        `Most systems choose the second option: work first, confirm after. Nothing gets lost, since the [[broker]] hands out a message again until somebody has confirmed it.

This is called [[at least once]]. Read the name carefully. It’s honest about the fact that twice can happen.`,
        lanes(
          'Broker|Worker',
          '0>1 Send invoice 7|1 Sends it|1>0x Done|0>1 Send invoice 7|1 Sends it again',
        ),
      ),
      page(
        'How long does the broker wait?',
        `A message that’s been handed out is hidden from others for a while. If no confirmation comes in time, it shows up again. Choose that time too short, and slow jobs are done twice, although nobody crashed.

Choose it too long, and after a real crash the job just sits there.`,
        dial(
          'Waiting time in seconds',
          '10|30|*60|600',
          (n) =>
            `A job takes up to 45 seconds. With {} s of waiting, ${n < 45 ? '**slow jobs run twice**' : n === 60 ? 'slow jobs finish, and a crash costs **one minute**' : 'a crash costs **ten minutes** before anyone tries again'}.`,
        ),
      ),
    ],
    [
      page(
        'Messages that never work',
        `One message contains a broken date, and every worker that touches it crashes. The broker hands it out again. And again. It can keep a whole team busy forever.

So count the attempts. After five or ten, put the message aside in a [[dead letter queue]], where a person can look at it.`,
        story(
          'First try=The worker crashes on message 12.|Second try=Another worker crashes on message 12.|Fifth try=The broker has seen enough.|Set aside=Message 12 moves to the dead letter queue, and everyone else goes on.',
        ),
      ),
      page(
        'Twice is fine if you plan for it',
        `You already know the cure. Make the work [[idempotent]], or give every message an ID and remember which ones are done. *At least once* plus *skip the repeats* gives you the result everybody wants.

The next lesson looks at how to remember them safely.`,
        choose('Set status to paid|Add 10 points|Send an email', [
          'Running “{}” twice: **no harm**, the status is the same.',
          'Running “{}” twice: **20 points**. You need to recognize repeats.',
          'Running “{}” twice: **two emails**. Awkward, and you can’t take it back.',
        ]),
      ),
    ],
    [],
    [
      'The work is done, but the broker doesn’t know that. What will it do with a job that nobody has confirmed?',
      'The job runs once for each delivery. Three confirmations get lost, and the fourth arrives. Count the runs.',
    ],
    [
      'If the confirmation is lost, the same job comes back and may be done a second time.',
      'Each lost confirmation leads to one more run of the same job.',
    ],
  ),
  lesson(
    [
      page(
        'The guest list',
        `At a party, the host ticks names off a list. If Ben goes out for some air and comes back, his name is ticked already. He gets in, and he doesn’t get a second welcome drink.

[[Deduplication|deduplication]] is that list. Every message has an ID, and you tick off the ones you’ve handled.`,
        note('Handled', '4: yes|7: yes|9: not yet'),
      ),
      page(
        'The list and the work belong together',
        `When do you tick the name? If you do it *before* the drink is served, a crash means no drink. If you do it *after*, a crash means a second one. It’s the same old gap.

So do both in a single step. If your work changes a database, put the ID in the *same* [[transaction]].`,
        code(
          'begin\n  insert into handled values (7)\n  update accounts\n    set points = points + 10\ncommit',
          [1, 4],
          'If 7 is already there, all of it fails',
        ),
      ),
    ],
    [
      page(
        '“Exactly once” is a slogan',
        `Can a message be *delivered* exactly once? No. If the confirmation gets lost, the sender can’t know whether to repeat, and you’re back at the first lesson of this course.

What you *can* have is a result that looks as if it had been delivered once. An honest name for it is [[effectively once]].`,
        compare(
          'Deliveries=Message 7 arrived three times. Nobody can rule that out.',
          'Effects=The points were added once. That’s what counts.',
          strip('7|7|7', [0, 1, 2]),
          strip('+10|skip|skip', [0]),
        ),
      ),
      page(
        'When the effect is outside',
        `The trick needs one store that holds both the list and the result. What if the effect is an email, or a payment at another company? Then you can’t put both into one transaction.

In that case, hand the ID to the other side and let *them* tick it off. Many payment services accept such a key for exactly this reason.`,
        python(
          `printer_knows_ids = False  # try True
labels = []

def print_label(order):
    if printer_knows_ids and order in labels:
        return
    labels.append(order)

print_label("order 5")
# Crash right here, before "order 5 is done" was saved.
print_label("order 5")
print("labels:", len(labels))`,
          'Let the other side check: set `printer_knows_ids` to `True`.',
          'printer_knows_ids = False ~> printer_knows_ids = True',
          'labels: 1',
        ),
      ),
    ],
    [
      page(
        'How long is the list?',
        `You can’t keep every ID forever. Usually you keep them for some days and rely on the fact that nothing older will come back. Or, if the IDs come in order, you only remember the highest one.

That second idea works surprisingly often, and it needs a single number for each sender.`,
        choose('every ID for 7 days|the highest ID', [
          'Remember {}: at 1,000 messages per second, that’s **600 million** entries.',
          'Remember {}: **one number** per sender, if messages arrive in order.',
        ]),
      ),
    ],
    [
      '',
      'Go through the deliveries from left to right and take each ID only when you see it for the first time.',
    ],
    [
      'A list of handled IDs turns repeated deliveries into a single effect.',
      'Only the first delivery of an ID has an effect, and all later ones are skipped.',
    ],
    'New, so apply it.|New, so apply it.|The same ID right after.|New, so apply it.|It was the very first one.|New, so apply it.|It came as the fourth.|New, so apply it.',
  ),
  lesson(
    [
      page(
        'Checkout lanes',
        `In a supermarket with one lane, everyone is served in the order in which they lined up. Open five lanes, and it’s five times as fast. But now somebody who came later may be out before you.

A [[stream]] makes the same deal. It’s split into [[partitions|partition]]. Inside each, the order is fixed. Between them, there’s none.`,
        branch('Stream{Partition 1{A, B, C};Partition 2{X, Y}}'),
      ),
      page(
        'The key decides the lane',
        `How do you get two events into the same partition? You give them the same key. The stream computes a [[hash]] of the key and picks the partition, the way we did with shards.

Use the order number as the key, and *paid* will always come after *created* for that order. Other orders may overtake it, and nobody minds.`,
        choose(
          'order number|random',
          [
            'With {} as the key: created, paid and shipped are in **one partition, in order**.',
            'With {} as the key: shipped may be read **before** paid.',
          ],
          (i) =>
            strip(
              i ? 'created|shipped|paid' : 'created|paid|shipped',
              i ? [1, 2] : [],
              '1st read|2nd read|3rd read',
            ),
        ),
      ),
    ],
    [
      page(
        'More lanes, more hands',
        `Each partition is read by one worker at a time, or else the order would be lost again. So the number of partitions limits how many workers can help.

Choose it generously at the start. Adding partitions later changes which key goes where.`,
        dial(
          'Workers',
          [1, 12, 4],
          (n) =>
            `With 8 partitions and {} ${n === 1 ? 'worker' : 'workers'}, **${Math.min(n, 8)}** ${n === 1 ? 'is' : 'are'} busy${n > 8 ? ` and **${n - 8}** ${n === 9 ? 'has' : 'have'} nothing to do` : ''}.`,
        ),
      ),
      page(
        'How much order do you need?',
        `People often ask for *everything in order*. It means one partition, one worker, and one slow message that stops the world.

Almost always, you need less. Ask *which two events must never be swapped?*, and give those the same key.`,
        python(
          `matches, moves_per_second = 50, 1000
lanes = 1  # try 50

# Order holds within a lane, and each lane has one worker.
print(moves_per_second // lanes, "moves per second in each lane")
print("moves of one match stay in order:", lanes <= matches)`,
          'One lane per match: set `lanes` to `50`.',
          'lanes = 1 ~> lanes = 50',
          '20 moves per second in each',
        ),
      ),
    ],
    [],
    [
      'A stream keeps its order inside each partition. Between partitions, anything goes, so check A, B, C and X, Y separately.',
      'There are two rules: 1 before 2, and 3 before 4. Any mix that respects both of them is possible.',
    ],
    [
      'Order is guaranteed inside a partition and nowhere else.',
      'Every merge that keeps each partition’s own order is a legal one.',
    ],
    'A, B, C and X, Y both keep their order.|First one partition, then the other.|The other way around is fine as well.|C comes before B, and that can’t be.|Y comes before X, and that can’t be.',
  ),
  lesson(
    [
      page(
        'A bookmark',
        `When you stop reading, you put a bookmark between two pages. It doesn’t say *I like this page*. It says *go on here*. Everything before it is read.

A consumer of a stream does the same with an [[offset]]. It’s the number of the next record to read, and it’s saved regularly.`,
        strip('20|21|22|23|24', [3], 'read|read|read|next|'),
      ),
      page(
        'The stream stays, the bookmark moves',
        `There’s an important difference from a normal queue. Reading a stream doesn’t remove anything. The records stay for days or weeks, and each reader has their own bookmark.

So several programs can read the same events at their own pace. And if you find a bug, you can move your bookmark back and read last week again.`,
        labels(
          'stack',
          'Billing=Bookmark at 1,204. Nearly up to date.|Search index=Bookmark at 1,198. A few records behind.|New report=Bookmark at 0. It was added today and is reading the whole history.',
        ),
      ),
    ],
    [
      page(
        'Off by one',
        `Is the bookmark on the *last* record you finished, or on the *next* one? Both are possible, and mixing them up costs you one record. Either one is skipped or one is done twice.

Most systems save the next one. It’s worth looking that up instead of guessing.`,
        strip('20|21|22|23|24', [3], 'done|done|last done|next|'),
      ),
      page(
        'Working on several at once',
        `A worker may handle 10 to 14 at the same time. Then 11 and 12 are done, while 10 is still being worked on. Where does the bookmark go?

It has to stay at 10. As long as there’s a gap, you may not move past it, or a crash would skip it.`,
        walk(
          'Start=10 to 14 are in progress. The bookmark is at 10.|11 is done=The bookmark stays. 10 is still open.|10 is done=Now 10 and 11 are finished. Move to 12.|14 is done=12 is still open, so stay at 12.',
          (i) =>
            strip(
              ['10|11|12|13|14', '10|11 ok|12|13|14', '10 ok|11 ok|12|13|14', '10 ok|11 ok|12|13|14 ok'][
                i
              ],
              [[0], [0], [2], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How often should you save it?',
        `If you save after every record, you’re slow. If you save once a minute, a crash makes you repeat a minute of work.

Since you can handle repeats, saving less often is usually fine.`,
        dial(
          'Seconds between saves',
          '1|*5|30|300',
          (n) =>
            `At 200 records per second, saving every {} s means that a crash makes you repeat up to **${(200 * n).toLocaleString('en-US')}** records.`,
        ),
      ),
    ],
    [
      'The number you save is the position where you want to continue. Everything before it must be finished, and nothing unfinished may be skipped.',
      'Go up from 10 and stop at the first gap. What was finished after the gap doesn’t count.',
    ],
    [
      'The saved position says where to go on, so it’s one past the last finished record.',
      'The position can’t jump over a gap, even if later records are finished.',
    ],
  ),
  lesson(
    [
      page(
        'Two notebooks',
        `You’re copying addresses from a phone book into a notebook, and in a second notebook you note how far you’ve got. Every time you’re interrupted, the two may disagree by one line.

If the second notebook is behind, you copy a line twice. If it’s *ahead*, a line is missing, and nothing tells you.`,
        versus(
          'Position is behind: Some lines are repeated; You can spot them',
          'Position is ahead: Some lines are missing; Nobody notices',
        ),
      ),
      page(
        'Choose your mistake',
        `A crash can always happen between the two. You can’t prevent that, but you can decide which side it falls on. Write the result first and the position second. Then the worst case is a repeat.

And repeats are a problem you’ve already solved.`,
        compare(
          'Position first=It says 32. Record 31 was never written. It’s lost.',
          'Result first=The position still says 31. Record 31 is done again and recognized.',
          strip('30 ok|31|32', [1], 'done|lost|next'),
          strip('30 ok|31 ok|32', [1], 'done|repeated|'),
        ),
      ),
    ],
    [
      page(
        'Or let them share a page',
        `If the results go into a database, you can save the position there as well, in the same [[transaction]]. Then both notebooks are one, and the gap disappears.

After a restart, you ask *your own database* where to go on, not the stream.`,
        story(
          'Begin=Start a transaction.|Work=Write the result of records 30 to 39.|Position=Write “next: 40” into the same database.|Commit=Both are there, or neither is. After a crash, the two always agree.',
        ),
      ),
      page(
        'Reading the past again',
        `Being able to repeat things safely has a pleasant side effect. You can do it on purpose. Found a bug in last week’s totals? Fix it, set the bookmark back by seven days, and let it run.

It’s one of the best reasons to keep events instead of only their results.`,
        dial(
          'Days to go back',
          [1, 14, 7],
          (n) =>
            `{} ${n === 1 ? 'day' : 'days'} of events at 100 per second, read at 5,000 per second, takes about **${fmt((n * 86400 * 100) / 5000 / 3600)} hours**.`,
        ),
      ),
    ],
    [],
    [
      'The work was done, and the bookmark wasn’t moved. Where will the reader go on after the restart?',
      'The effects are saved together with their IDs, so repeats are harmless. When is it safe to move the bookmark forward?',
    ],
    [
      'If the position isn’t saved after the work, the work is repeated after a crash.',
      'Save the effects first and the position last, and a crash can never skip anything.',
    ],
  ),
  lesson(
    [
      page(
        'The bathtub',
        `Water runs into a tub faster than it drains. It doesn’t matter how large the tub is. A bigger one only takes longer to overflow.

A queue is a tub. As long as the work comes in slightly faster than it’s finished, the [[backlog]] grows, and nothing you do to the queue will change that.`,
        lines('Small tub:0 20 40 60 60 60 60|Large tub:0 20 40 60 80 100 120', 'Seconds', 'Waiting'),
      ),
      page(
        'What queues are good for',
        `They’re made for *bursts*. A hundred orders at noon, ten per minute the rest of the day: the queue evens it out, and nobody has to buy a machine that’s only busy at noon.

They don’t help against a *permanent* shortage. For that, you need more workers or less work.`,
        choose('for a minute|all day', [
          'Twice the usual load {}: the queue fills up, and it’s **empty again** ten minutes later.',
          'Twice the usual load {}: the queue grows until **the disk is full**.',
        ]),
      ),
    ],
    [
      page(
        'Tell them to slow down',
        `What can a full tub do? It can overflow, or it can turn off the tap. Turning off the tap is called [[backpressure]]. The slow part tells the fast part: *not so quickly, please.*

Then the sender slows down, and *its* sender does too, until it reaches the person clicking the button. They see a spinner, and that’s more honest than a promise nobody can keep.`,
        story(
          'Slow=The database can take only 80 records per second.|Full=The queue in front of it reaches its limit.|Push back=The service gets “try later” and accepts fewer requests.|Balance=80 come in, and 80 go out. Nothing overflows.',
        ),
      ),
      page(
        'Age is better than length',
        `How do you notice a problem early? The number of waiting messages says little. A thousand can be nothing or a disaster, depending on how fast you are.

Look at the *oldest* message instead. *It’s been waiting for eight minutes* is something everyone understands.`,
        dial(
          'Messages handled per second',
          '10|100|*1000',
          (n) =>
            `6,000 messages are waiting. At {} per second, a new one has to wait **${n === 10 ? '10 minutes' : n === 100 ? '1 minute' : '6 seconds'}**.`,
        ),
      ),
    ],
    [
      page(
        'Is old work still worth doing?',
        `After an hour of downtime, there are a million messages in line. Some of them are *Your taxi arrives in 3 minutes*. Sending those now would be silly.

Give messages an expiry date. Throwing away what nobody needs anymore is the fastest way to catch up.`,
        versus('Drop it: “Ana is typing…”; “Your taxi is here”', 'Keep it: Chat messages; Invoices'),
      ),
    ],
    ['', 'If more flows in than can be handled, the line grows. At which rate is it just about stable?'],
    [
      'If work arrives faster than it’s done, the backlog grows by the difference every second.',
      'A queue stays stable only if no more comes in than can be handled.',
    ],
  ),
  lesson(
    [
      page(
        'The whole pipeline',
        `Let’s put it together. An order comes in, goes through a stream and is picked up by a worker, which changes a database. Each arrow can fail, and each has its protection.

None of the parts is difficult on its own. The art is not to forget any.`,
        labels(
          'row',
          'Sender=Repeats until the broker confirms. Every event has an ID.|Stream=Keeps the order per key and never forgets a confirmed event.|Worker=Reads from its saved position. After a crash, it reads some of it again.|Database=Stores the result and the ID together, and ignores repeats.',
        ),
      ),
      page(
        'Practice a crash',
        `Here’s a worker that has read 40 to 43. It has finished 40 and 41 and has saved position 40. Now it crashes. What does its replacement do?

It doesn’t need to know anything about the crash. It follows the same rules as always.`,
        walk(
          'Start=The saved position is 40, so it reads 40, 41, 42, 43.|40 and 41=Their IDs are known. Skip.|42=New. Apply it, and save the ID with it.|43=The same. Now move the position to 44.',
          (i) => strip('40|41|42|43|44', [[0, 1, 2, 3], [0, 1], [2], [4]][i]),
        ),
      ),
    ],
    [
      page(
        'One bad record',
        `What if record 42 fails every time? You have a choice. Stop there and call for help, or set it aside and move on.

It depends on whether the later records need it. For *balance changes on one account*, stop. For *thumbnails of photos*, move on.`,
        choose('stop at 42|set 42 aside', [
          'If you {}, nothing gets out of order, and **everything behind it waits**.',
          'If you {}, the rest continues, and **somebody has to look at 42** later.',
        ]),
      ),
      page(
        'What you can promise now',
        `Your system can say: *every order is processed, and none is processed twice*. That’s a strong sentence. It rests on three habits that you’ve practiced in this unit.

Repeat until it’s confirmed. Recognize repeats by their ID. Save the result before you move on.`,
        stack(
          'Every order counts once|Results before position|Recognize repeats|Repeat until confirmed',
        ),
      ),
    ],
    [],
    [
      '',
      'Find the end of the finished stretch without gaps. A success after a failed record doesn’t move the position.',
    ],
    [
      'Going back a little and skipping what’s done loses nothing.',
      'The next position is the first unfinished record, whatever succeeded after it.',
    ],
    'It’s before the saved position.|Its ID is in the list already.|Finished before the crash, so skip it.|This one was never done.',
  ),
]
