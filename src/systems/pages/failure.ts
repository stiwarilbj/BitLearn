import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  balance,
  chips,
  choose,
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  lines,
  machine,
  map,
  note,
  page,
  sim,
  steps,
  strip,
  talk,
  tiles,
  versus,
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
export const failure = [
  lesson(
    [
      page(
        'Did they get your message?',
        `You text a friend: *Dinner at 7?* An hour passes and nothing comes back. Maybe the message never arrived. Maybe they read it and said yes in their head. Maybe their phone died while they were typing.

You have one observation, silence, and at least three stories that explain it.`,
        talk('you: Dinner at 7?|you: Hello?|you: …'),
      ),
      page(
        'Computers have the same problem',
        `On one computer, a function call either returns or crashes, and you notice both. In a [[distributed system]], the thing you’re calling lives somewhere else. All you have is messages, and messages can vanish in both directions.

Follow the two cases below. The caller sees exactly the same thing in both, which is nothing.`,
        compare(
          'Request lost=The hotel never heard of you. No room is booked.',
          'Reply lost=The room is booked. You just don’t know it.',
          lanes('You|Hotel', '0>1x Book a room|0 Still waiting'),
          lanes('You|Hotel', '0>1 Book a room|1 Books it|1>0x Booked!|0 Still waiting'),
        ),
      ),
    ],
    [
      page(
        'Some of it works, some of it doesn’t',
        `When your laptop fails, all of it fails. It’s annoying, but it’s clear. A system of a hundred machines hardly ever fails like that. One disk is full, one cable is loose, one server is restarting, and the other ninety-seven are fine.

That’s [[partial failure]], and it’s the reason this course exists. The hard part isn’t that things break. It’s that you can’t tell *which* things.`,
        waffle('Running:97|Slow:1|Restarting:1|Unreachable:1'),
      ),
      page(
        'Slow looks like dead',
        `A crashed server sends no reply. A busy server sends no reply *yet*. Until the answer arrives, the two are impossible to tell apart, no matter how clever your program is.

So the caller has to make a decision without knowing. It can keep waiting, or it can give up and say *I don’t know*.`,
        python(
          `waited = 10  # seconds, try 15
busy_server_replies_after = 12

if waited >= busy_server_replies_after:
    print("A reply! It was only busy.")
else:
    print("No reply within", waited, "seconds.")
    print("Crashed? Busy? Nobody can tell yet.")`,
          'Wait `15` seconds. What can you say now?',
          'waited = 10 ~> waited = 15',
          'only busy',
        ),
      ),
    ],
    [
      page(
        'How likely is a quiet day?',
        `One machine that fails once in three years feels solid. Buy a lot of them, and something is always broken somewhere.

Large systems don’t try to prevent every failure. They’re built so that a failure is an ordinary Tuesday.`,
        dial(
          'Machines',
          '1|10|*100|1000|10000',
          (n) =>
            `With {} ${n === 1 ? 'machine' : 'machines'} that each fail once in three years, you see a failure about every **${n === 1 ? 'three years' : n === 10 ? 'four months' : n === 100 ? '11 days' : n === 1000 ? '26 hours' : 'three hours'}**.`,
        ),
      ),
    ],
    [
      '',
      'Go through each story and ask one thing: would the caller hear anything in time? If not, the story fits the silence.',
    ],
    [
      'A missing reply is compatible with several histories, so silence proves nothing about what happened.',
      'Work that never started, work that finished and work still in line can all look the same from outside.',
    ],
    'The request itself was lost.|The work was done, only the answer is missing.|A slow server is silent too.|Then there would have been a reply.',
  ),
  lesson(
    [
      page(
        'Is it the road or the town?',
        `You try to drive to a village and find the road closed. Is the village gone? Of course not. A neighbor who took the other road had lunch there an hour ago.

Networks are the same. When you can’t reach a machine, you’ve learned about the *way there*. The machine itself may be perfectly well.`,
        map('You:1.5:5|Bridge:5:8.4|Village:8.5:5|Neighbor:5:1.6', 'Neighbor>Village'),
      ),
      page(
        'Everybody has their own view',
        `In a network of five machines there are ten connections. Any of them can fail alone. So at any moment, two machines may honestly disagree about whether a third one is up.

Neither of them is lying. They’re looking from different places.`,
        dial(
          'Machines',
          [2, 12, 5],
          (n) =>
            `{} machines have **${(n * (n - 1)) / 2}** connections between pairs, and each can break on its own.`,
        ),
      ),
    ],
    [
      page(
        'Ask someone else',
        `One failed attempt is weak evidence. Many systems ask around before they declare a machine dead: *I can’t reach Dora, can one of you?* If two others get an answer, the problem is your own connection.

It costs a few extra messages and prevents a lot of false alarms.`,
        walk(
          'Ping=Ana pings Dora. No answer.|Ask=Ana asks Ben to try.|Relay=Ben pings Dora and gets a reply.|Result=Dora is fine. The path from Ana to Dora is broken.',
          grow('Ana|Ben|Dora', '0>2x Are you there?|0>1 Can you try?|1>2 Are you there?|1>0 She’s fine'),
        ),
      ),
      page(
        'The pulse',
        `Instead of asking, you can also listen. Each machine sends a short [[heartbeat]] every second. As long as it keeps coming, all is well. If a few in a row are missing, you start to worry.

A [[failure detector]] turns that worry into a decision. It’s allowed to be wrong, so the rest of the system has to survive a healthy machine being treated as dead.`,
        strip('beat|beat|beat|-|-|-', [3, 4, 5], '1 s|2 s|3 s|4 s|5 s|6 s'),
      ),
    ],
    [
      page(
        'Two ways to be wrong',
        `A nervous detector reacts quickly and accuses healthy machines. A calm one hardly ever makes a mistake and takes forever to notice a real crash.

You can move between the two, but you can’t have both. It’s the same trade as with a smoke detector.`,
        dial(
          'Missed beats',
          [1, 10, 3],
          (n) =>
            `Give up after {} missed ${n === 1 ? 'beat' : 'beats'}: a real crash is noticed after about **${n} s**, and ${n < 3 ? 'one short hiccup already causes a **false alarm**' : n < 6 ? 'false alarms are **rare**' : 'false alarms are very rare, but users **wait a long time**'}.`,
        ),
      ),
    ],
    [
      'You have two reports from two places. Look for a story in which both are true at the same moment, and don’t assume more than you need.',
      'A machine counts as alive if its reply arrived in time. A late reply doesn’t count, and neither does a missing one.',
    ],
    [
      'A failed connection tells you about one path at one moment, not about the health of a machine.',
      'A monitor can confirm who answered in time, and everyone else is only suspected.',
    ],
  ),
  lesson(
    [
      page(
        'How long do you wait for the bus?',
        `The bus is due at 8:00. At 8:02 you’re relaxed. At 8:15 you’re wondering. At some point you give up and call a taxi. When exactly?

A [[timeout]] is that decision, made in advance. Give up too early, and the bus comes around the corner as the taxi drives off. Give up too late, and you’ve wasted the morning.`,
        balance('Too short', 'Too long', 0),
      ),
      page(
        'Distance has a price',
        `A message can’t go faster than light. In a glass fiber, light covers about 200 kilometers in a millisecond, and the reply has to come all the way back.

So the [[round trip]] sets a lower limit. No faster server can help with that, only a closer one.`,
        dial(
          'Distance in km',
          '10|500|*6000|18000',
          (n) =>
            `Over {} km, light alone needs **${fmt((2 * n) / 200)} ms** for the round trip${n === 10 ? ', which is hardly noticeable' : n === 500 ? ', about the distance from Paris to Amsterdam' : n === 6000 ? ', about New York to Paris' : ', nearly the other side of the planet'}.`,
        ),
      ),
    ],
    [
      page(
        'Look at the slow ones',
        `Response times aren’t neat. Most replies come quickly, and a few take ten times as long. If you set the timer to the *average*, a large part of all healthy calls will be declared dead.

So people look at a high [[percentile]]. If 99 of 100 replies arrive within 80 ms, a timeout a bit above 80 ms loses only one call in a hundred.`,
        choose(
          'average|p90|p99',
          [
            'With a timeout at the {} (20 ms), **35 of 100** healthy calls are cut off.',
            'With a timeout at {} (45 ms), **10 of 100** healthy calls are cut off.',
            'With a timeout at {} (80 ms), **1 of 100** healthy calls is cut off.',
          ],
          (i) =>
            bars('average|p90|p99', [20, 45, 80], 'Timeout in ms, for one example service', '', 100),
        ),
      ),
      page(
        'Timeouts inside timeouts',
        `A user waits for a page. The page calls a shop service, which calls a stock service. If the user gives up after two seconds, there’s no point in the stock service working for ten.

So pass on the time that’s *left*. Each service gets a smaller budget than the one that called it. And when the budget is gone, everybody can stop.`,
        labels(
          'nest',
          'User=Waits 2,000 ms and then closes the tab.|Page=Has 1,800 ms left when it calls the shop.|Shop=Has 1,500 ms left when it asks for the stock.|Stock=Has 1,200 ms. After that, nobody is listening anymore.',
        ),
      ),
    ],
    [],
    [
      '',
      'The timer should be just long enough for the replies you want and too short for the one you don’t.',
    ],
    [
      'A timeout has to cover both trips over the network and the work in between.',
      'The best timeout sits just above the normal replies and well below the hopeless ones.',
    ],
  ),
  lesson(
    [
      page(
        '“Did you say two pizzas?”',
        `You order a pizza by phone, and the line goes dead before they repeat your order. So you call again and order. An hour later, two pizzas arrive.

Nobody made a mistake. You didn’t know whether the first call had worked, and the second one was a perfectly good order.`,
        lanes(
          'You|Pizzeria',
          '0>1 One pizza, please|1 Makes a pizza|1>0x Coming up|0>1 One pizza, please|1 Makes a pizza',
        ),
      ),
      page(
        'Retrying is still right',
        `It would be tempting to never try again. But most failures on a network are short: a dropped packet, a server restarting. A second try usually works, and users never notice.

Look at what a few tries do for a connection that loses one request in ten.`,
        dial(
          'Tries',
          [1, 5, 1],
          (n) =>
            `With {} ${n === 1 ? 'try' : 'tries'}, **${fmt(100 * (1 - 0.1 ** n))}%** of requests get through.`,
        ),
      ),
    ],
    [
      page(
        'Three promises',
        `How often is a request carried out? There are only a few options, and each has a price.

The middle one is what you get when you simply repeat until it works. It’s common, and it means that the receiver has to be ready for duplicates.`,
        tiles(
          'At most once=Send it and forget it. It may be lost, but it’s never doubled.|At least once=Repeat until there’s an answer. Never lost, sometimes doubled.|Exactly once=Repeat, and let the receiver ignore what it already has.',
        ),
      ),
      page(
        'Retries multiply',
        `Imagine a chain of services in which each one tries three times. The first calls the second three times, and each of those calls is tried three times again.

When the last service is struggling, this is the opposite of help. A common rule is to retry in *one* place, usually the one closest to the user.`,
        dial(
          'Services in the chain',
          [1, 5, 3],
          (n) =>
            `With {} ${n === 1 ? 'layer' : 'layers'} of three tries each, one click can become **${3 ** n}** calls at the bottom.`,
        ),
      ),
    ],
    [
      page(
        'Not every error deserves a second try',
        `*Timed out* might work next time. *Card number has only 12 digits* never will, however often you ask.

So the first question after a failure is whether time could fix it.`,
        versus(
          'Worth another try: Timed out; Temporarily unavailable; Too many requests',
          'Don’t bother: Wrong password; No such page; Card number too short',
        ),
      ),
    ],
    [
      '',
      'Count every arrival, the first one included. Each of them does the full amount of work again.',
    ],
    [
      'Repeating a request repeats its effect unless the server can tell that it’s a repeat.',
      'One original and its retries all count, so three deliveries mean three times the effect.',
    ],
    'This one did exactly what was asked.|Losing a reply changes no data.|Giving up changes nothing on the server.|The same wish, carried out again.|The number was already wrong.',
  ),
  lesson(
    [
      page(
        'The impatient elevator passenger',
        `Someone presses the elevator button seven times. The elevator comes once. It doesn’t come faster, and it doesn’t come seven times either.

That’s a well designed button. In our field, it’s called [[idempotent]]: doing it again changes nothing. If all operations were like that, a retry would never hurt anyone.`,
        chips('press|press|press|press', [0]),
      ),
      page(
        'Say where, not how far',
        `You’re guiding someone who is hanging a picture. *Move it 5 cm up* depends on how often they hear it. *Put it at 160 cm* doesn’t.

Whenever you can, send the result and not the step.`,
        choose(
          'up 5 cm|to 160 cm',
          [
            'They hear “{}” three times: the picture ends up at **170 cm** instead of 160.',
            'They hear “{}” three times: the picture is at **160 cm**.',
          ],
          (i) => strip(i ? '155|160|160|160' : '155|160|165|170', [3], 'start|1st|2nd|3rd'),
        ),
      ),
    ],
    [
      page(
        'Turning a change into a state',
        `Often you can rewrite an operation so that it becomes safe. Instead of *add 1 to likes*, store *Ana likes this*. Then count the names.

The number is the same, and pressing twice does no harm. You’ve moved from counting *events* to remembering *facts*.`,
        compare(
          'Counting=Ana’s click arrives twice, so the counter says 2.',
          'Remembering=Ana’s click arrives twice, and there’s still one Ana in the list.',
          strip('0|1|2', [2], 'start|click|again'),
          strip('-|Ana|Ana', [2], 'start|click|again'),
        ),
      ),
      page(
        'The answer may differ',
        `Delete a photo twice, and the second reply may be *not found*. Is that still idempotent? Yes. What counts is the state that’s left behind, and the photo is gone either way.

The caller should be prepared, though. After a retry, *not found* can be very good news.`,
        lanes(
          'Phone|Server',
          '0>1 Delete photo 81|1 Deletes it|1>0x Done|0>1 Delete photo 81|1>0 Not found',
        ),
      ),
    ],
    [
      page(
        'Watch what else happens',
        `*Set status to shipped* is harmless to repeat. But what if the server also sends an email each time? The data is fine, and the customer has three messages.

Idempotence is a promise about *all* the effects you care about. Emails, invoices and log entries count too.`,
        python(
          `minutes_late = 30  # when the repeated request arrives, try 0

requests = [(0, "5 Main St"), (10, "9 Oak Ave"),
            (minutes_late, "5 Main St")]
address = None
# The server handles them in the order in which they arrive.
for minute, new in sorted(requests, key=lambda r: r[0]):
    address = new
    print("minute", minute, "->", address)
print("final address:", address)`,
          'Send the repeat right away: set `minutes_late` to `0`.',
          'minutes_late = 30 ~> minutes_late = 0',
          'final address: 9 Oak Ave',
        ),
      ),
    ],
    [
      '',
      'Do each of them twice in your head and compare the data afterward. If nothing changed the second time, it’s safe.',
    ],
    [
      'Operations that describe an end state can be repeated, and operations that describe a change can’t.',
      'Adding to a set or removing something twice leaves the same data as doing it once.',
    ],
    'The second press says the same thing.|It’s gone, and it stays gone.|The button is already lit.|Two times one degree is two degrees.|The second flip undoes the first.',
  ),
  lesson(
    [
      page(
        'The cloakroom ticket',
        `You hand over your coat and get ticket 58. If you come back three times and show ticket 58, you’ll never get three coats. The number stands for *one coat*, however often it’s shown.

An [[idempotency key]] is a ticket for a request. The client makes it up before the first try and sends the same one with every try after that.`,
        machine('Ticket 58|Ticket 58|Ticket 58', 'Cloakroom', 'One coat'),
      ),
      page(
        'What the server does with it',
        `The server keeps a small table: this ID led to that result. When a request arrives, it looks there first.

The second visitor gets the *same receipt* as the first. From the outside, it looks as if the work had been done once, and that’s true.`,
        walk(
          'First try=ID 7f3 is new. Do the work and save “7f3, booked”.|Reply lost=The client hears nothing.|Second try=ID 7f3 is in the table already.|Answer=Send the saved result. Nothing is booked again.',
          grow('Client|Server', '0>1 Book, ID 7f3|1>0x Booked|0>1 Book, ID 7f3|1>0 Booked (saved)'),
        ),
      ),
    ],
    [
      page(
        'The gap between two steps',
        `Suppose the server books the room and *then* writes down the ID. If it crashes in between, the room is booked and nobody remembers. The next try will book a second one.

The two writes have to be [[atomic]]. Either both are there after a crash, or neither is.`,
        compare(
          'Two steps=Booked, then a crash. The ID was never saved, so a retry books again.',
          'One step=Booking and ID are saved together. A crash can’t get between them.',
          strip('Book|CRASH|Save ID', [1]),
          strip('Book + ID|CRASH', [1]),
        ),
      ),
      page(
        'Who makes up the ID?',
        `It has to be the client, and it has to happen *before* the first request. If the server handed out the ID, the reply containing it could get lost, and you’d be back at the start.

Any long random number will do. The odds of two clients picking the same one are so small that nobody plans for it.`,
        code(
          'const id = crypto.randomUUID()\n\nawait retry(() =>\n  pay({ id, amount: 30 }))',
          [0],
          'Made once, outside the retry',
        ),
      ),
    ],
    [
      page(
        'How long do you keep the tickets?',
        `You can’t store every ID forever. Many payment services remember them for about a day. A retry usually comes within seconds, so a day is generous.

After that, the same ID counts as a new request. That’s worth knowing if your phone was offline all weekend.`,
        dial(
          'Days',
          [1, 30, 1],
          (n) =>
            `At 2 million requests a day and 200 bytes each, keeping IDs for {} ${n === 1 ? 'day' : 'days'} takes **${fmt(0.4 * n)} GB**.`,
        ),
      ),
    ],
    [
      'The store can only recognize a repeat if something about it stays the same. Which ID belongs to this one purchase, and to no other?',
      'Something has to exist before the first attempt, and one step protects you from a crash halfway through.',
    ],
    [
      'Reusing one ID for all attempts lets the server recognize them as the same purchase.',
      'Saving the ID and the order together means a retry finds either both or neither.',
    ],
  ),
  lesson(
    [
      page(
        'Everybody calls the restaurant at once',
        `A popular restaurant opens its phone line at noon. A thousand people call, and the line collapses. They all wait one minute and call again. All of them. At the same time.

The restaurant isn’t slow because it’s small. It’s slow because the callers move in step.`,
        lines('Calls:1000 0 990 0 980 0 970 0', 'Half minutes', ''),
      ),
      page(
        'Wait longer each time',
        `If the first retry failed, the server is probably in trouble. Give it more room each time: one second, then two, then four. That’s [[exponential backoff]].

It’s friendly in both directions. A short hiccup is repaired at once, and a long outage isn’t made worse.`,
        dial(
          'Failed tries so far',
          [1, 8, 3],
          (n) =>
            `After {} failed ${n === 1 ? 'try' : 'tries'}, starting from one second, you wait **${2 ** (n - 1)} s** before the next.`,
        ),
      ),
    ],
    [
      page(
        'Break the rhythm',
        `Backoff alone doesn't solve the restaurant's problem. If a thousand clients fail together, they also wait together and return together. The waves just get further apart, and each one is as tall as before.

The cure is [[jitter]]. Each client picks a *random* moment within its waiting time. The wave flattens into a trickle that the server can handle, and nobody had to make a plan with anybody else.`,
        sim(
          'storm',
          { clients: 1000, able: 100, wait: 'double' },
          'These waves never end. Find a way for everyone to get an answer within 60 seconds and with fewer than 3,000 calls.',
          'finished<=60 calls<=3000',
        ),
      ),
      page(
        'When to stop',
        `Retries are extra work, and they arrive exactly when the server has the least to spare. In a bad moment, they can keep it down long after the original cause is gone. That’s a [[retry storm]].

So put a cap on the number of tries and on the waiting time. Some clients also carry a budget: at most one retry for every ten normal requests.`,
        note(
          'Load during a total outage',
          'No limit: keeps growing|3 tries: up to 3 times|10% budget: up to 1.1 times',
        ),
      ),
    ],
    [],
    [
      '',
      'The wait doubles each time: 50, 100, and so on. Keep doubling until it reaches 350 or more, and count which retry you’re at.',
    ],
    [
      'The server treats equal IDs as one request and different IDs as different requests.',
      'Doubling gets you from very short waits to long ones in only a few steps.',
    ],
    'No entry yet, so do the work.|There’s an entry, so send it back.|A new ID is a new purchase.',
  ),
  lesson(
    [
      page(
        'Put the pieces together',
        `You now have a small toolbox. A *timeout* so nobody waits forever. A *retry* because most failures pass. An *ID* so that a retry does no damage. And *backoff with jitter* so that retries don’t become an attack.

Each piece fixes a problem that the one before it creates.`,
        steps(
          'Timeout: stop waiting|Retry: try again|ID: recognize a repeat|Backoff and jitter: stay polite',
        ),
      ),
      page(
        'Where you keep the ID matters',
        `An ID in the server’s memory works until the server restarts. Then the table is empty, and an old request looks brand new.

So it belongs in the database, and the database itself should refuse a second row with the same ID. That way, two copies of the server can’t both say yes.`,
        compare(
          'In memory=After a restart, request 7f3 is unknown again. It’s carried out twice.',
          'In the database=After a restart, 7f3 is still there. The saved result is returned.',
          strip('7f3|RESTART|-', [2]),
          strip('7f3|RESTART|7f3', [2]),
        ),
      ),
    ],
    [
      page(
        'One key can’t do everything',
        `The request ID protects you from *yourself*, from your own repeats. It does nothing against someone else who wants the same thing at the same moment. They have a different ID, and both are perfectly new.

For that, you need a second rule about the thing itself: *one room, one night, one guest*.`,
        python(
          `one_guest_per_seat = True  # try False

seen_ids, guests = set(), []
for request_id, guest in [("id-1", "Mia"), ("id-1", "Mia"),
                          ("id-2", "Tom")]:
    if request_id in seen_ids:
        continue  # Mia's own repeat
    seen_ids.add(request_id)
    if one_guest_per_seat and guests:
        print(guest, "is told: already taken")
    else:
        guests.append(guest)
print(len(guests), "guests in H4:", guests)`,
          'Drop the seat rule: set `one_guest_per_seat` to `False`.',
          'one_guest_per_seat = True ~> one_guest_per_seat = False',
          '2 guests in H4',
        ),
      ),
      page(
        'Test the ugly moments',
        `These systems work fine in a demo. They break when the power goes out between two lines of code. So test exactly that.

Good teams stop servers on purpose, drop replies and send every request twice. If nobody notices, the design is sound.`,
        steps('Send everything twice|Drop the reply|Kill the server halfway|Send two rivals at once'),
      ),
    ],
    [],
    [
      'The server might restart between the two requests, and everything in its memory would be gone. Which of these ideas still works after that?',
      'There are three different problems here: the same buyer twice, two different buyers, and too many tries at once. Each needs its own answer.',
    ],
    [
      'A record that survives a restart is what makes a retry safe, not patience or memory.',
      'Repeats, rival customers and overload are separate problems and need separate protection.',
    ],
  ),
]
