import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  branch,
  choose,
  code,
  compare,
  dial,
  lanes,
  lengths,
  lesson,
  map,
  note,
  page,
  story,
  strip,
  table,
  talk,
  tiles,
  waffle,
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
export const design = [
  lesson(
    [
      page(
        'Opening night',
        `You’re going to build something now: a ticket shop for a concert. At 10:00, sales open, 200,000 people are waiting, and there are 12,000 seats. Phones lose their connection, servers crash, and everyone presses *buy* twice.

You have all the tools. In this last unit, you put them in the right places.`,
        waffle('Get a ticket:6|Don’t:94'),
      ),
      page(
        'Start with the promises',
        `Beginners start with *which database should we use?* Start with a sentence that a customer would understand instead. *Nobody gets a seat that somebody else already has.*

If you can’t say it in plain words, you can’t build it, and you can’t test it either.`,
        tiles(
          'To the buyer=“If we say it’s yours, it’s yours.”|To everyone=“One seat, one ticket.”|To the business=“If a page is broken, we can still sell.”',
        ),
      ),
    ],
    [
      page(
        'Write down what you don’t promise',
        `This is just as important. The number of people on the site may be wrong. The seat map may be two seconds old, so somebody may click on a seat that has just been taken.

That’s fine as long as the *purchase* checks again. Every promise you leave out makes the system faster.`,
        choose('seat map|purchase', [
          'The {} may be 2 seconds old. **200,000 people** can look at it from a cache.',
          'The {} has to be exact. It checks **the one true copy** of that seat.',
        ]),
      ),
      page(
        'The numbers on the back of an envelope',
        `How big does it have to be? 200,000 people, each loading the seat map every 5 seconds, is a lot of reading. But only 12,000 seats can be sold, however many people are trying.

Reading and buying are so different that they need two different solutions.`,
        dial(
          'Seconds the seat map is cached',
          '0|1|*2|10',
          (n) =>
            `200,000 people look at the map every 5 seconds. With a cache of {} s, the database gets **${n === 0 ? '40,000 reads' : n === 1 ? '1 read' : n === 2 ? 'half a read' : 'a tenth of a read'}** per second for each version of the map.`,
        ),
      ),
    ],
    [
      page(
        'Your toolbox',
        `Before you start, look at what’s in it. For every problem in this unit, there’s something you’ve already used.

The final exam, so to speak, is choosing which one belongs where.`,
        table(
          'Problem,Tool/Two buyers for one seat,A claim with a condition/A lost reply,A request ID/A crashed server,A replicated log/An old copy,A version floor/Too many visitors,Shedding and jitter',
        ),
      ),
    ],
    [
      'Different screens need different promises. Paying for strong guarantees everywhere is slow and unnecessary, so think about the damage an old answer would do.',
      'One seat, one owner: that’s about buyers competing. A confirmed order that never goes backward: that’s about what one buyer sees.',
    ],
    [
      'Decide for each screen what a wrong or old answer would cost, and pay only for what matters.',
      'A design starts with promises, and each promise needs its own mechanism.',
    ],
    'The buyer knows about it, so it has to be there.|Two people can’t have the same seat.|A new show can appear a minute later.|Nobody will ever check this number.',
  ),
  lesson(
    [
      page(
        'One judge per seat',
        `Two people want seat K9. If two different servers handle the requests, each of them could say yes. So both requests have to end up at the same place, where one judge decides.

It doesn’t have to be the same judge for *all* seats. That’s the freedom that makes it fast.`,
        lanes('Ana|K9’s shard|Ben', '0>1 K9, please|2>1 K9, please|1>0 It’s yours|1>2 Sorry, taken'),
      ),
      page(
        'How many judges?',
        `At 10:00, thousands of people want seats in the same second. With one shard for the whole show, they all stand in one line. If show *and* seat are in the key, the line splits up.

Every seat belongs to exactly one shard, and each shard has a manageable crowd.`,
        dial(
          'Shards',
          '1|4|*16|64',
          (n) =>
            `20,000 claims in the first second, spread over {} ${n === 1 ? 'shard' : 'shards'}: **${Math.round(20000 / n).toLocaleString('en-US')}** each. One shard can handle about 2,000, so ${n >= 16 ? 'that’s **enough**' : '**most have to wait**'}.`,
        ),
      ),
    ],
    [
      page(
        'Ask and take in one step',
        `Inside the shard, the rule from the unit on transactions applies. Don’t look first and take later. Say *give me K9 if it’s free*, and let the shard answer with yes or no.

Then write the ticket *and* the request ID together. You’ll need the ID in the next lesson.`,
        story(
          'Claim=“K9 for Ana, if it’s free. Request Q81.”|Check=The seat is free, and Q81 is new.|Save=Owner Ana, request Q81, version 41, all in one step.|Answer=“It’s yours.” Ben’s claim now finds an owner and gets a no.',
        ),
      ),
      page(
        'What if this shard dies?',
        `A judge that forgets its decisions after a crash is useless. So each shard isn’t one machine but a small group with a [[Raft]] log. A claim counts when a majority has stored it.

The buyer hears *yes* only after that. It takes a few milliseconds longer, and it’s the difference between a ticket and a hope.`,
        compare(
          'Yes before the majority=The leader dies. The new one has never heard of Ana’s seat.',
          'Yes after the majority=The leader dies. The new one has the claim in its log.',
          strip('Leader: K9|B|C', [0]),
          strip('Leader: K9|B: K9|C', [0, 1]),
        ),
      ),
    ],
    [
      page(
        'What about four seats together?',
        `A family wants K9 to K12. If the seats are on four different shards, you need a transaction over four shards. If your key is *show and row*, they’re all in one place.

A small change in the key can save you a whole protocol.`,
        python(
          `key = "show + row"  # try "show"
clicks, rows = 9000, 30

shards = rows if key == "show + row" else 1
# In both cases, K9 to K12 are on one shard. But how busy is it?
print("busiest shard:", clicks // shards, "clicks per second")
print("too much" if clicks // shards > 1000 else "fine")`,
          'Use the whole show as the key: set `key` to `"show"`.',
          'key = "show + row" ~> key = "show"',
          '9000 clicks per second',
        ),
      ),
    ],
    [
      '',
      'The claim must be decided and safely stored on several machines before anybody says yes. Put the answer to the buyer at the very end.',
    ],
    [
      'A shard key that contains the seat brings all rivals for that seat to one place.',
      'Tell the buyer yes only after a majority has stored the decision.',
    ],
    'The same show and seat give the same key.|The whole show is in one place.|Two buyers have two different keys.|Two clicks have two different times.',
  ),
  lesson(
    [
      page(
        'Ana in the subway',
        `Ana presses *buy*. The train enters a tunnel. Her request made it out, but the reply can’t get in. On the server, the seat is hers. On her phone, there’s a spinner.

She does what everyone does and presses *buy* again. Your design decides whether that’s harmless.`,
        lanes('Ana|Server', '0>1 Buy K9, Q81|1 Saves K9 and Q81|1>0x It’s yours'),
      ),
      page(
        'The ID is born with the wish',
        `The app creates the request ID when Ana *opens the checkout*, not when she presses the button. So all her attempts carry the same one, even after the app was closed and opened again.

That means it has to be stored on the phone. An ID that’s forgotten is no better than none.`,
        choose('when she presses buy|when checkout opens', [
          'ID made {}: two presses, **two IDs**, possibly two orders.',
          'ID made {}: two presses, **one ID**, one order.',
        ]),
      ),
    ],
    [
      page(
        'The server’s side',
        `When Q81 arrives for the second time, the server finds it in its table and sends back the stored ticket. It doesn’t check whether the seat is free. It isn’t, because Ana has it!

That’s a classic bug: a retry that gets the answer *sorry, taken*, taken by yourself.`,
        compare(
          'Seat first=“K9 is taken.” Ana is told no, although it’s her own seat.',
          'ID first=“Q81 is known.” Ana gets her ticket.',
        ),
      ),
      page(
        'The same ID with different contents',
        `What if Q81 comes again, but this time for seat M3? Then something is wrong: a bug, or somebody playing tricks. The server should store what the ID was *for* and refuse if it doesn’t match.

Returning the ticket for K9 would only confuse everyone.`,
        python(
          `saved = {"Q81": "K9"}  # what this ID was used for
now = "M3"  # the seat in the new request, try "K9"

if saved["Q81"] == now:
    print("here is your ticket for", now)
else:
    # One ID, one wish. Don't guess what they meant.
    print("refused: Q81 was for", saved["Q81"])`,
          'Ask for the same seat again: set `now` to `"K9"`.',
          'now = "M3" ~> now = "K9"',
          'here is your ticket for K9',
        ),
      ),
    ],
    [
      page(
        'And the payment?',
        `The money goes through another company. If your server crashes after paying and before saving, you’re facing the same question again: *did it work?*

So the payment gets a stable ID as well, for example *Q81-pay*. Ask as often as you like. The payment service will recognize it.`,
        code(
          'pay(\n  amount=ticket.price,\n  id=request.id + "-pay"\n)',
          [2],
          'The same ID on every try',
        ),
      ),
    ],
    [
      '',
      'The order exists already. Which responses give the buyer the same result again, without a second purchase?',
    ],
    [
      'Repeating a request is fine as long as it carries the same ID.',
      'A repeated request gets the saved result, and nothing is bought or charged again.',
    ],
    'The first try, with its ID.|Waiting does no harm.|From now on, it looks like a new purchase.|The damage was done one line earlier.',
  ),
  lesson(
    [
      page(
        'From the couch to the airport',
        `Ana bought her ticket at home. Now she’s at an airport on another continent and opens *My tickets*. The nearest copy of the data is 10 ms away, and it hasn’t heard about her purchase yet.

*You have no tickets.* You can imagine her face.`,
        map('Leader:2:6|Old copy:8:7.6|Ana:8:3', 'Ana>Old copy'),
      ),
      page(
        'Carry the number with you',
        `Her app knows that her purchase was version 41. It sends that number along: *my tickets, please, and nothing older than 41*.

The nearby copy sees that it’s at 39 and is honest about it.`,
        walk(
          'Ask=“My tickets, at least version 41.”|Check=The nearby copy has applied 39.|Options=Wait a moment, or pass the question on.|Answer=After 60 ms it’s at 42. Now it may answer.',
          grow(
            'Ana|Nearby copy|Leader',
            '0>1 At least v41|1 I’m at v39|2>1 v40, v41, v42|1>0 Your ticket, v42',
          ),
        ),
      ),
    ],
    [
      page(
        'Wait or travel?',
        `If the nearby copy is only a little behind, waiting is faster than asking the leader on the other side of the world. If it’s far behind, it isn’t.

A good router knows how far behind each copy is, and picks the better option.`,
        dial(
          'The copy is behind by, in ms',
          '20|*60|200|2000',
          (n) =>
            `The leader is 150 ms away. The nearby copy is behind by {} ms, so ${n + 10 < 160 ? `**wait for it**: ${n + 10} ms in total` : '**go to the leader**: 150 ms'}.`,
        ),
      ),
      page(
        'Everyone else can have the old copy',
        `Only Ana carries a floor. A visitor who’s just looking at the program has none, so any copy will do.

That’s what makes it cheap. The strict rule applies to a handful of requests, and the other 99% are answered from next door.`,
        compare(
          'With a floor=Ana’s tickets. Only copies at 41 or above.',
          'Without a floor=The program of the season. Any copy, 10 ms.',
          strip('v39|v42|v43', [1, 2], '10 ms|90 ms|150 ms'),
          strip('v39|v42|v43', [0, 1, 2], '10 ms|90 ms|150 ms'),
        ),
      ),
    ],
    [],
    [
      'The guarantee is about versions, not about places. Which plan checks the version first and only then looks at the distance?',
      'The floor starts with the purchase and goes up with every answer. Each time, take the fastest one that qualifies.',
    ],
    [
      'Any copy that has reached the floor will do, so choose the closest one of those.',
      'Every answer raises the floor, so a fast but older copy may no longer be used.',
    ],
  ),
  lesson(
    [
      page(
        'The cable under the ocean',
        `In the middle of the sale, the connection between two regions breaks. West has two of the five machines that look after seat K9, and East has three. In both places, somebody wants that seat.

Both sides are up. Both have customers. You know what the rule is.`,
        map('W1:1.6:6.6|W2:1.6:3|E1:7:8|E2:8.6:5|E3:7:2', 'W1>W2|E1>E2|E2>E3|E3>E1'),
      ),
      page(
        'What each side may do',
        `East has three votes. It can elect a leader, store claims on a majority and sell. West can’t. Its two machines may not decide anything about K9, however friendly the customer is.

If West sold the seat anyway, two people would stand in front of it on Saturday.`,
        choose('East|West', [
          'A buyer in {} wants K9: three votes, **sold**.',
          'A buyer in {} wants K9: two votes. **“We can’t confirm this right now.”**',
        ]),
      ),
    ],
    [
      page(
        'What West can still offer',
        `Being unable to sell doesn’t mean being useless. West can still show the program, the photos and a seat map with a note: *as of 10:42*. It can take down an email address and get back to people.

It just can’t say *it’s yours*.`,
        tiles(
          'Show the program=Yes. It hardly ever changes.|Show the seat map=Yes, with the time it was made.|Sell a seat=No. That needs a majority.|Accept a wish=Yes: “We’ll tell you as soon as we know.”',
        ),
      ),
      page(
        'Where do you put the five?',
        `If all the machines of a shard are in one region, a cable can’t split them, but a power cut takes all of them. If they’re spread over three regions, any one region may fail.

The price is that every sale has to wait for a reply from another region.`,
        lengths(
          'All in one building:2|Three cities nearby:12|Three continents:140',
          'ms',
          'That’s how long a sale waits for its majority. Pick the disaster you want to survive.',
        ),
      ),
    ],
    [],
    [
      'There are five voters, and the split is two against three. Which side can win an election and store a claim on a majority?',
      'A side needs three of five. Work out who’s together, and pick everyone in the larger group.',
    ],
    [
      'During a split, only the side with a majority may sell the seat.',
      'All the members of the larger group can take part in electing a leader and storing the sale.',
    ],
  ),
  lesson(
    [
      page(
        'Who tells the others?',
        `A seat has been sold. Now the email service should send a confirmation, the statistics should count it, and the seat map has to change. These are other systems, with their own databases.

You could write the sale and then send a message. But what if the power goes out *between* those two lines?`,
        code(
          'save(sale)\n# power cut here\nsend("seat sold", sale)',
          [1],
          'Saved, and nobody will ever know',
        ),
      ),
      page(
        'Put the message in the same drawer',
        `Don’t send the message. *Save* it, in the same database and in the same [[transaction]] as the sale. This table of unsent messages is called an [[outbox]].

Now there’s only one step. Either the sale and its message are both there, or neither is.`,
        compare(
          'Two steps=A crash in between leaves a sale without a message.',
          'One transaction=The sale and the message are saved together.',
          strip('sale|CRASH|message', [1]),
          strip('sale + message|CRASH', [0]),
        ),
      ),
    ],
    [
      page(
        'The mail carrier',
        `A small program, the [[relay]], looks into the outbox again and again. It sends what’s there and then marks it as sent. If it crashes after sending and before marking, it’ll send the message again.

You know the answer to that by now. Every message has an ID, and the receiver skips what it has already seen.`,
        story(
          'Look=Message 88 is unsent.|Send=The email service receives it.|Crash=The relay dies before it can mark 88 as sent.|Repeat=After the restart, it sends 88 again. The email service recognizes it.',
        ),
      ),
      page(
        'How fresh does it have to be?',
        `There’s a delay between the sale and the email, usually well below a second. Nobody minds.

But don’t build something on it that has to be right *immediately*. Whether K9 is free is decided by the shard, never by the statistics.`,
        python(
          `sold = 11998  # what the shards know
events_waiting = 3  # not counted yet, try 0

print("statistics:", sold - events_waiting)
print("the shards:", sold)
# Good enough for a chart, but not for selling K9.`,
          'Wait for the statistics: set `events_waiting` to `0`.',
          'events_waiting = 3 ~> events_waiting = 0',
          'statistics: 11998',
        ),
      ),
    ],
    [
      page(
        'Events are useful in other ways',
        `Once every sale is published as an event, other teams can use it without asking you. A new report, a fraud check, a display at the entrance. Each reads the [[stream]] at its own pace.

You’ve separated *selling* from *everything that follows from it*. If the statistics are down on opening night, tickets are still being sold.`,
        branch('Seat sold{Email;Statistics;Seat map;Fraud check}'),
      ),
    ],
    [
      '',
      'The order and the note are saved together. After that, a separate program sends the note, and it may have to send it twice.',
    ],
    [
      'Between saving and announcing there’s always a gap, and only a saved note bridges it.',
      'The outbox makes sure that the message is sent at least once, and its ID makes a repeat harmless.',
    ],
    'The crash comes after the save, so no one is told.|The crash comes after the send, so there’s no sale.|The note survives and is sent after the restart.',
  ),
  lesson(
    [
      page(
        'Back from the dead',
        `In the middle of the evening, a machine disappeared. It was the leader for the shard with K9. The others elected a new one and sold forty more seats. Now the old one is back, full of confidence, with a half-finished sale in its log.

What does it have to do before it may talk to customers again?`,
        talk('Old leader: Term 11, I’m the leader!|The others: It’s term 12.|Old leader: Oh.'),
      ),
      page(
        'Three steps to rejoin',
        `You’ve seen all of them in the unit on Raft. Here they are in one place, in the order in which they happen.

No person has to do anything. A machine can come back at three in the morning, and nobody needs to wake up.`,
        story(
          'Step down=The higher term makes it a follower.|Drop=Its half-finished sale was never on a majority. It’s removed.|Catch up=It gets the forty sales it missed.|Serve=Once it has applied them, it may answer again.',
        ),
      ),
    ],
    [
      page(
        'What happened to the half-finished sale?',
        `Someone had clicked *buy*, and the old leader had written it down without getting a majority. That buyer never got a yes. Their app repeated the request with the same ID and reached the new leader.

There, it was handled like any other. Perhaps the seat was still free, and perhaps it wasn’t. Either way, there’s one honest answer.`,
        compare(
          'Without an ID=Nobody knows whether the retry is a second purchase.',
          'With an ID=The new leader has never seen Q95, so it decides now, once.',
        ),
      ),
      page(
        'Don’t send it into the crowd',
        `A machine that has just come back has empty caches and forty sales to catch up on. If the router sends it a third of the traffic right away, it may fall over again.

Let it catch up first, then give it a little, and then its full share.`,
        dial(
          'Versions behind',
          [0, 40, 40, 10],
          (n) =>
            `The old leader is {} versions behind. Ana’s floor is the newest version, so it ${n ? '**may not answer her** yet' : '**may answer her** again'}.`,
        ),
      ),
    ],
    [],
    [
      'A higher term has shown up. What does that say about the old leader, and what does it have to do before it may answer a strict read?',
      'At first, only one copy has reached 48. Keep the highest version you’ve seen in mind, and watch who’s available each time.',
    ],
    [
      'A returning leader steps down and catches up before it answers for the group again.',
      'As machines come and go, the best copy changes, and the floor still decides who may answer.',
    ],
  ),
  lesson(
    [
      page(
        '9:59',
        `Everything’s ready. The seat map is cached in twenty cities. Each seat belongs to a shard with five machines in three regions. Every checkout has its own ID. The outbox is empty.

In one minute, 200,000 people will press the same button. Some of them will press it twice.`,
        note(
          'Ready?',
          'Seat map: cached, 2 s old|Seats: 16 shards, 5 copies each|Checkout: one ID per purchase|Extras: can be switched off',
        ),
      ),
      page(
        'What will go wrong',
        `Something will. You don’t know what, but you know what each failure *looks like* and what the system will do about it.

Here are four of them, each with the protection that takes care of it.`,
        tiles(
          'A reply gets lost=The same request ID brings back the saved ticket.|A leader dies=The others elect a new one that has every confirmed sale.|A copy is behind=The version floor keeps the buyer away from it.|Too many people=Extras are turned off, and the rest get a time to come back.',
        ),
      ),
    ],
    [
      page(
        'What you say when you can’t say',
        `At 10:07, a region is cut off. Ana, who has a ticket, opens the app there. The copy is too old, and nobody else can be reached. What does the screen say?

This sentence is as much a part of your design as the shard key.`,
        choose('“You have no tickets.”|“We can’t load them now.”', [
          '{} That’s **false**, and she might buy a second one.',
          '{} That’s **true**. Add “your order K9 is safe”, and she can relax.',
        ]),
      ),
      page(
        '10:14',
        `Sold out. 12,000 seats, 12,000 tickets, no seat sold twice. One machine crashed, one cable failed, and about nine hundred people pressed *buy* more than once.

Hardly anybody noticed. That’s what success looks like in this field: it’s a remarkably boring evening.`,
        bars('Seats|Tickets sold|Sold twice', [12000, 12000, 0], 'After fourteen minutes', '', 12000),
      ),
    ],
    [
      page(
        'What stays with you',
        `Technologies will change. The questions won’t. *What do I really know if there’s no answer? What if this happens twice? Who decides? How old may this be? What do we say when we don’t know?*

Ask them whenever two computers have to work together. You’ll be surprised how often nobody else has.`,
        story(
          'Silence=It proves nothing.|Repeats=They will happen. Plan for them.|Decisions=One place, or a majority.|Honesty=“I don’t know yet” is a good answer.',
        ),
      ),
    ],
    [
      'When you can’t give a correct answer, you can still give an honest one. Imagine being the buyer who reads each message.',
      'Four reads, one transfer in the middle, and one machine that drops out. Keep the floor in mind, and remember that waiting is allowed.',
    ],
    [
      'An honest “we don’t know right now” is better than a wrong answer that sounds sure.',
      'You can lose a machine and still keep every promise, if you accept a short wait.',
    ],
    'Honest, and it calms the buyer down.|Not helpful, but not false.|False, and it scares people.|False, and it leads to a second purchase.',
  ),
]
