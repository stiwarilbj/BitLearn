import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  compare,
  columns,
  runs,
  wire,
  table,
  tiles,
  story,
  code,
  note,
  lengths,
  labels,
  waffle,
  lanes,
  strip,
  mock,
  cascade,
} from '../../read/model.ts'

const left = [800, 780, 720, 630, 510]

export default {
  1659: lesson(
    [
      page(
        'The promise you never made',
        `The florists’ team has tidied up. The field \`stem_cm\` is called \`length\` now, which is clearly better. All tests are green, and the new version is live by noon. At five past twelve, the shop shows roses without any length.

Nobody had ever promised that the field would keep its name. But everything that can be seen from outside is a promise as soon as somebody relies on it. You don’t get to decide what you’ve promised. Your readers do.`,
        compare(
          ':undo: Before=The shop reads `stem_cm`.',
          ':wipe: After=The shop still reads `stem_cm`.',
          code('{\n  "id": 4711,\n  "stem_cm": 60\n}', [2]),
          code('{\n  "id": 4711,\n  "length": 60\n}', [2]),
        ),
      ),
      page(
        'A new name in four calm steps',
        `You can still tidy up. It just isn’t one change, but several, with some waiting in between. For a while, the answer simply says it twice.`,
        walk(
          'Add=The new name comes in, next to the old one. Both say the same thing.|Tell=Write to everybody who reads the old one, and give them a date.|Count=Each request that still needs the old name is counted. The number falls, week by week.|Remove=When nobody has asked for four weeks, the old name goes. Not a day earlier.',
          (i) =>
            code(
              i < 3
                ? '{\n  "id": 4711,\n  "stem_cm": 60,\n  "length": 60\n}'
                : '{\n  "id": 4711,\n  "length": 60\n}',
              [[3], [2, 3], [2], [2]][i],
              ['+ length', 'both are there', ['', '', 'still read 312 times today'][i] ?? '', 'done'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What you may always do',
        `There’s a simple rule behind all of this. In an answer, you may add, but not take away. In a question, it’s the other way around: you may ask for less, but not for more. If you suddenly demand a phone number with each order, everyone who doesn’t send one gets an error.

A change that nobody has to react to is [[backward compatible]]. That only works if the readers play along. The phone app in the simulator refused every field it didn’t know. A [[tolerant reader]] takes what it needs and ignores the rest.`,
        table(
          ',In the answer,In the question/Add something,fine,only if it’s optional/Take something away,somebody will notice,fine/Rename,never,never/New unit,never,never',
        ),
      ),
      page(
        'How long does an old version live?',
        `A web page is new for everyone tomorrow. An app on a phone isn’t. Some people update once a year, and they buy flowers too.`,
        dial(
          'Weeks since the new app came out',
          '1|*4|12|52',
          (n) => {
            const p = { 1: 62, 4: 31, 12: 14, 52: 4 }[n]!
            return `After {} ${n === 1 ? 'week' : 'weeks'}, **${p}%** of Posy’s app users still have the old version. ${p > 50 ? 'Take the old field out now, and most of them see an error.' : p > 20 ? 'That’s far too many to forget about.' : p > 5 ? 'Friendly reminders in the app help.' : 'For these few, the app shows: please update.'}`
          },
          (n) => {
            const p = { 1: 62, 4: 31, 12: 14, 52: 4 }[n]!
            return waffle(`Old:${p}|New:${100 - p}`)
          },
        ),
      ),
    ],
    [
      page(
        'And if it really has to break?',
        `Sometimes, you can’t avoid it. The price needs a currency, and a plain number won’t do anymore. Then build a second version next to the first, for example under \`/v2/\`, and run both. That sounds like a lot of work, and it is. So version 2 should be rare, and version 1 needs a day on which it ends.`,
        cheat(
          'A promise in writing',
          'Answers: Add, but don’t take away|Questions: Ask for less, never for more|Readers: Take what you need, ignore the rest|Rename: Both names for a while, count, then remove|Really different? A second version, with an end date for the first|Check: A small test compares old and new with every change',
        ),
      ),
    ],
  ),
  1660: lesson(
    [
      page(
        'Who needs all those names?',
        `When two programs talk, they usually send text: \`"length_cm": 60\`. It’s easy to read for you and me. But the florists’ program gets that message 40,000 times a day, and each time, it says again that the 60 is a length in centimeters. Of 95 characters, 11 carry the news. The rest is packaging.

So put the names on a list, once, and give a copy of it to both sides. Then the message only needs the numbers. That’s the idea behind [[protocol buffers]].`,
        lengths('With names:95|With numbers:11', ' bytes', 'the same order'),
      ),
      page(
        'The list both sides have',
        `It’s a small file, and programs for nearly every language can be made from it. Tap a part of the line \`int32 stems = 3;\`. The 3 at the end isn’t a value.`,
        parts(
          'row',
          '`int32`=The kind of value: a whole number. Whoever tries to send “twelve” finds out before the program even runs.|`stems`=The name, for people. It never travels. You could rename it, and nobody outside would notice.|`= 3`=The number, for programs. It’s in every message, and it can never change again.',
        ),
      ),
    ],
    [
      page(
        'A burned number',
        `The old program that read 900 stems is no invention of ours. It happens whenever somebody takes out a field and gives its number to a new one. There’s no error and no warning. The message is perfectly fine, it just means something else.

That’s why there’s a line for retired numbers. Whatever is behind \`reserved\` can’t be used again by mistake, not even by someone who joins the team in three years.`,
        code(
          'message Order {\n  reserved 3;          // was: stems\n  int32 order = 1;\n  Flower flower = 2;\n  int32 length_cm = 4;\n  int32 weight_g = 7;  // the next free one\n}',
          [1, 5],
        ),
      ),
      page(
        'Is it about the bytes?',
        `Eighty-four bytes saved, with every single message! That sounds great in a meeting. Multiply it with your own numbers before you’re impressed.`,
        dial(
          'Messages a day',
          '40000|1000000|*40000000|2000000000',
          (n) => {
            const gb = (n * 84) / 1e9
            return `With {} messages, that’s ${gb < 1 ? Math.round(gb * 1000) + ' megabytes' : Math.round(gb).toLocaleString('en-US') + ' gigabytes'} a day. ${gb < 0.01 ? 'One photo weighs more.' : gb < 1 ? 'Nobody will thank you for that.' : gb < 100 ? 'A few dollars a month, at best.' : 'Now it’s a line on the bill.'}`
          },
          (n) => {
            const gb = (n * 84) / 1e9
            return columns(
              `Saved:${gb < 1 ? Math.max(1, Math.round(gb * 1000)) : Math.round(gb)}|One movie:${gb < 1 ? 4000 : 4}`,
              gb < 1 ? ' MB' : ' GB',
            )
          },
        ),
      ),
    ],
    [
      page(
        'The real gain is the list',
        `So why do so many teams use it between their services? Because the list is a contract that a computer can read. Both sides get finished code from it, a typo shows up while you’re writing, and a tool can say before the release whether a change breaks the promise.

For people from outside, and for everything you want to read in a browser, text is still the better choice. Nobody likes to look at \`08 e7 24\` at three in the morning.`,
        cheat(
          'Numbers instead of names',
          '1 to 15: One byte each, for what’s always there|From 16: Two bytes, for the rest|Zero and empty: Aren’t sent at all|A field goes: Its number is burned, write `reserved`|Between your own services: Worth it for the shared list|For the outside: Stay with text',
        ),
      ),
    ],
  ),
  1661: lesson(
    [
      page(
        'Three copies, one is sweating',
        `Prices was slow, so the team started three more copies. Nothing changed. One copy is at 95 percent, and the others are twiddling their thumbs.

Nobody made a mistake. The shop opened a connection in the morning and has kept it ever since, because opening a new one takes time. It’s like a phone call that never ends. Whoever picked up at eight gets every question of the day. And the new colleagues sit next to phones that don’t ring.`,
        wire(
          'Shop:0:1|Prices 1:1:0|Prices 2:1:1|Prices 3:1:2',
          '0>1 every call|0>2x never rings|0>3x never rings',
          [1],
        ),
      ),
      page(
        'What fits through one connection',
        `[[gRPC]] is a popular way for services to call each other. One connection carries many calls side by side, and a call can also be more than one question and one answer.`,
        choose(
          'A question|A flow of answers|A flow of questions|A conversation',
          [
            '{}: “What does the rose cost?” “$4.90.” That’s most of what services say to each other.',
            '{}: “Tell me where the courier is.” And then a new place every few seconds, until the door opens.',
            '{}: The courier’s phone sends one position after another. At the end, there’s a single “thanks, 214 received”.',
            '{}: Both talk whenever they like, for example while florist and shop agree on a replacement.',
          ],
          (i) =>
            lanes(
              'Caller|Service',
              [
                '0>1 rose?|1>0 $4.90',
                '0>1 where?|1>0 Elm St|1>0 Main St|1>0 at the door',
                '0>1 here|0>1 here|0>1 here|1>0 thanks',
                '0>1 no tulips?|1>0 lilies|0>1 how much?|1>0 same price',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Who hands out the calls, and when?',
        `In Kubernetes, a service has one address, and behind it are all its copies. The network spreads new connections over them. It works at the level of cables and doors, though, and doesn’t look inside. It can’t see that 600 separate calls run through one connection.

With old web requests, that was no problem, because connections were short. The longer they live, the more this fair rule turns into a lottery.`,
        runs('Short:A B C A B C A B C|Long:A A A A A A A A A', [], true),
      ),
      page(
        'Four ways to a fair share',
        `All of these work. They differ in who has to know the copies, and in who has to change their program.`,
        parts(
          'stack',
          'Hang up now and then=The server ends each connection after a few minutes. Simple, and the shares are still a matter of luck.|Know all copies=The caller gets the whole list and takes turns itself. No detour, but every caller needs that code.|A proxy in between=It reads each call and picks a copy. Costs half a millisecond, and nobody has to change a program.|An assistant on each side=The same thing, but right next to the program. You’ll meet it three lessons from now.',
        ),
      ),
    ],
    [
      page(
        'Look at the shares, not at the sum',
        `“Prices is at 32 percent.” That’s the average of 95, 1 and 1, and it hides the whole story. So whenever something’s slow although there’s room, put the copies next to each other. If one bar sticks out, more copies won’t help. Somebody has to hand out the work differently.`,
        columns('Copy 1:95|Copy 2:1|Copy 3:1', '%', 'on average, that’s 32'),
      ),
    ],
  ),
  1662: lesson(
    [
      page(
        'An address book with loose pages',
        `Posy’s services move all the time. A machine gets updated, a copy crashes, five new ones start for the weekend. The address \`10.0.2.9\` belongs to Prices today, to Photos tomorrow, and to nobody next week. Nobody can write it into a program.

So there’s a list. Whoever starts signs up. Whoever wants to call looks it up. This is called [[service discovery]], and it sounds like a solved problem. The interesting part is what happens to those who leave without saying goodbye.`,
        note('Prices', '10.0.1.4: here|10.0.2.9: here?|10.0.3.7: here|10.0.1.8: just moved in'),
      ),
      page(
        'The life of an entry',
        `An entry is a [[lease]]: it runs out unless somebody renews it. That turns silence into information, and silence is all you get from a dead machine.`,
        walk(
          'Sign up=The copy has started and says: Prices, at 10.0.2.9.|Say hello=Every five seconds, it says “I’m here”. That’s all it takes to stay on the list.|Fall silent=The machine dies. Nobody can sign out anymore. The clock on the entry keeps running.|Struck off=After three missed hellos, the entry is gone. Everybody who looks from now on won’t see it.',
          (i) =>
            runs(
              [
                '10.0.2.9:here - - - - -',
                '10.0.2.9:here here here - - -',
                '10.0.2.9:here here here ? ? -',
                '10.0.2.9:here here here ? ? off!',
              ][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'The list is always a little wrong',
        `You can say hello more often, or lose patience sooner. But you can’t get rid of the gap. Between the moment a copy dies and the moment the last caller knows about it, there are always a few seconds in which somebody calls nobody.

And the other end hurts as well. If you strike somebody off after a single missed hello, you’ll throw out healthy copies that were just busy, always on the days when you need them most. So the caller needs a plan: if nobody answers, take the next address.`,
        lengths(
          'Missed hellos:15|The caller’s old list:10',
          ' s',
          'until the last caller knows, with 5 seconds between hellos',
        ),
      ),
      page(
        'Who does the looking up?',
        `Somebody has to turn “Prices” into an address. It can be the caller itself, or somebody who sits on the way there.`,
        flip(
          'The caller=It keeps the list itself, knows all copies and picks one. Quick, and every program needs a piece of code for it.',
          'Somebody on the way=The caller always dials the same number. A proxy or Kubernetes knows who’s there. Simple, and one more thing that can fail.',
          wire('Shop:0:0|The list:1:0|Prices:1:1', '0>1 who’s there?|0>2 calls directly', [1]),
          wire(
            'Shop:0:0|Proxy:1:0|The list:1:1|Prices:2:0',
            '0>1 Prices, please|1>2 who’s there?|1>3 passes on',
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'What if the list is gone?',
        `The list is one of the few things that everybody needs. If it can’t be reached for a minute, a caller has two choices: panic, or keep using what it knew last. The second one is nearly always better. Most addresses from a minute ago are still right.

So old entries aren’t only a problem. On a bad day, they’re what keeps the shop open.`,
        cheat(
          'Who’s where?',
          'Sign up: Each copy, when it’s really ready|Stay: A hello every few seconds|Leave: Sign out if you can, otherwise time does it|Patience: Three missed hellos, not one|Nobody there? Try the next address|The list is down: Keep using the last one',
        ),
      ),
    ],
  ),
  1663: lesson(
    [
      page(
        'The most expensive small question',
        `Every few seconds, somebody asks each copy: “How are you?” It’s a tiny request, written in ten minutes. And it decides whether your customers get a page. If the answer is bad, the copy gets no more visitors.

This [[health check]] has brought down more shops than you’d think, and usually out of good intentions. Someone added: “And check the database too, just to be safe.”`,
        story(
          '3:12 pm=The photo service has a problem.|3:12 pm=All four copies notice, and report: not well.|3:13 pm=All four are sent home.|3:13 pm=Nobody can buy flowers, because of a few pictures.',
        ),
      ),
      page(
        'Two questions that get mixed up',
        `“Should you be restarted?” and “should you get visitors?” aren’t the same. Look at who can do something about the problem.`,
        choose(
          'hangs|is still starting|misses the database',
          [
            'A copy that {} needs a restart. It won’t get out of there on its own.',
            'A copy that {} needs time. Restart it now, and it starts from zero, again and again.',
            'A copy that {} needs nothing from you. A restart won’t repair somebody else’s database, and five restarts make it worse.',
          ],
          (i) =>
            table(
              [
                ',Answer/Restart it?,yes/Send visitors?,no',
                ',Answer/Restart it?,no/Send visitors?,not yet',
                ',Answer/Restart it?,no/Send visitors?,yes + a friendly error',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'If everybody is ill, the doctor is wrong',
        `One copy out of four looks ill? Probably true. All four at the same second? Then the problem is somewhere else, or in the question itself. Sending all of them home helps nobody.

That’s why good load balancers have a floor. In Envoy, a widely used proxy, it’s 50 percent by default: if fewer than half of the copies look well, it stops believing the answers and spreads the visitors over all of them. Such a rule is said to [[fail open]].`,
        compare(
          ':up: One of four=Send it home. The others can manage.',
          ':shield: All four=Ignore the answers, and carry on with everybody.',
          strip('well|well|ill|well', [2]),
          strip('ill|ill|ill|ill', [0, 1, 2, 3]),
        ),
      ),
      page(
        'How quickly should you lose faith?',
        `Every ten seconds, each copy is asked how it is. How many bad answers in a row does it take until you believe them?`,
        dial(
          'Bad answers in a row',
          [1, 10, 3],
          (n) =>
            `After {} ${n === 1 ? 'bad answer' : 'bad answers'}, a stuck copy is out in ${n * 10} seconds. ${n === 1 ? 'But so is everyone who was busy for a moment.' : n < 5 ? 'A short hiccup is forgiven.' : 'That’s patient. Until then, a quarter of your visitors get no answer.'}`,
          (n) =>
            runs(
              `Copy:${Array.from({ length: 10 }, (_, i) => (i < n ? 'ill' : 'off')).join(' ')}`,
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Ask about yourself',
        `A good check asks a copy for something it can answer alone. Can you take a request, do a small piece of work, and reply within a second? That finds the ones that hang. Everything about neighbors belongs in a different place: on the screens and alarms of the people who can repair it.`,
        cheat(
          'How are you, really?',
          'Restart? Only if it can’t recover alone|Visitors? Only if it can answer a small order|Neighbors: Don’t belong in the check|Patience: Two or three bad answers|A floor: If half of them look ill, stop believing it|Try it: Turn off the photos, and see whether the shop stays open',
        ),
      ),
    ],
  ),
  1664: lesson(
    [
      page(
        'Everybody does the same chores',
        `By now, each service at Posy encrypts its calls, tries again if one fails, stops calling whoever is down, and counts everything. The code for it exists in Java, in Go and in Python. When a mistake was found in the Java part, it took five weeks until all services had the new version.

None of that has anything to do with flowers. So give it to somebody else.`,
        tiles(
          ':lock: Lock=Encrypt each call, and check who’s calling.|:undo: Again=Repeat what failed, but not forever.|:swap: Spread=Choose a copy for each call.|:ruler: Measure=How many, how slow, how many errors?',
        ),
      ),
      page(
        'The same call, with and without help',
        `The assistant is a program of its own. It sits right next to yours, and all calls go through it. That’s a [[sidecar]], like the seat next to a motorcycle.`,
        flip(
          'Without=The program does everything itself. Two lines about prices, and the rest is chores.',
          'With=The program calls as if nothing could go wrong. The assistant takes care of the rest.',
          code(
            'for (n = 1; n <= 3; n++) {\n  try {\n    t = startClock()\n    p = get(encrypt(url), 2000)\n    count(t, p.status)\n    return p\n  } catch { wait(n * 100) }\n}',
            [3, 5],
          ),
          code("return get('http://prices/rose')", [0]),
        ),
      ),
    ],
    [
      page(
        'Sixty copies want sixty lunches',
        `Together with one place that gives the orders, all these assistants form a [[service mesh]]. It’s convenient, and it isn’t free. According to the Istio project, one sidecar takes about 60 megabytes of memory when it’s busy. For a program with 40 megabytes, that’s an assistant bigger than its boss.

That’s why there’s a second design. One small helper per machine does the locks and the counting. Only where somebody needs more, such as retries, an extra one reads the calls.`,
        columns(
          'One per copy:3600|One per machine:60|Plus two readers:180',
          ' MB',
          '60 copies on 5 machines',
        ),
      ),
      page(
        'What happens to a call',
        `Follow one question from the shop to Prices. Neither of the two programs notices that anybody helped, and that’s the point.`,
        walk(
          'Out=The shop calls Prices, in plain text. Its assistant picks up before the call leaves the machine.|Choose=The assistant picks a copy that’s well, encrypts the call and starts a clock.|Check=On the other side, the assistant of Prices checks who’s calling, and unlocks the message.|Answer=If something goes wrong on the way, the first assistant tries another copy. The shop never finds out.',
          (i) =>
            wire(
              'Shop:0:0|Helper A:1:0|Helper B:1:1|Prices:0:1',
              [
                '0>1 plain',
                '0>1 plain|1>2 locked',
                '1>2 locked|2>3 plain',
                '3>2 $4.90|2>1 locked|1>0 $4.90',
              ][i],
              [[0], [1], [2], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Do you need one?',
        `With five services in one language, no. Take a good library and be done in an afternoon. A mesh is one more system that has to be learned, updated and understood at night.

It starts to pay off when there are many services in several languages, or when somebody has to prove that every single call is encrypted. And even then, assistants only know calls. They can’t tell whether it’s all right to order the same bouquet twice. That still has to be in your code.`,
        cheat(
          'An assistant for every program',
          'Few services, one language: A library is enough|Many languages: An assistant pays off|Every line encrypted: The most common reason|Memory: One per copy adds up quickly|Retries: Only for what may happen twice|Your job: What a call means',
        ),
      ),
    ],
  ),
  1665: lesson(
    [
      page(
        'A kitchen that keeps cooking',
        `A guest orders, waits for half an hour, gets up and leaves. In the kitchen, nobody knows. The cook is still stirring, somebody runs to the cellar for wine, and the next guests wait because all the stoves are busy.

That’s how programs work, unless you do something about it. The app on the phone gives up after 0.8 seconds. The door behind it, the shop, Orders, Florists and Stock carry on, because each of them has its own idea of how long is too long.`,
        cascade(
          'Phone:0:800|Door:20:2000|Shop:80:2000|Orders:170:2000|Florists:290:2000!',
          'Guest leaves:800',
        ),
      ),
      page(
        'Take the time with you',
        `The trick is one number that travels with the call: how much time is left. Whoever gets it takes their own work off and passes on the rest. The end of it is called a [[deadline]].`,
        walk(
          'Door=“You have 800 milliseconds.” It uses 20 of them itself.|Shop=Gets 780, and needs 60 to find the bouquet.|Orders=720 are left. It looks up the address, which takes 90.|Florists=630 are left, and 120 go into the calendar.|Stock=510. If counting takes longer than that, there’s no point in starting.',
          (i) => columns(`Left:${left[i]}|Used:${800 - left[i]}`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Nobody pulls the plug for you',
        `Many tools pass the deadline on by themselves. In Java and Go, gRPC does, if you call the next service from within the first call. But two things are up to you.

First: someone has to set it. By default, there’s no deadline at all, and a call may wait forever. Second: when the time is up, the caller gets an error, but the function on the other side runs on. It has to look at the clock itself, before every expensive step.`,
        code(
          'for (const shelf of shelves) {\n  if (call.deadline < now()) return  // too late\n  count += await countRoses(shelf)\n}',
          [1],
        ),
      ),
      page(
        'Your own limit, or the customer’s?',
        `Most programs start out with a fixed limit for each call. That’s better than nothing. See what it does in a chain.`,
        flip(
          'Two seconds each=Everybody waits up to two seconds for the next one. All five are reasonable, and together they’re absurd.',
          'One deadline=There’s one clock, and it belongs to the customer. When it’s over, it’s over for everybody.',
          runs(
            'Customer:waits gone - - -|Shop:waits waits waits waits -|Stock:- works works works works',
            [],
            true,
          ),
          runs('Customer:waits gone - - -|Shop:waits stop - - -|Stock:- stop - - -', [], true),
        ),
      ),
    ],
    [
      page(
        'Something is better than exactly',
        `A deadline doesn’t only save work. It lets a program decide. With 510 milliseconds left, Florists can ask Stock. With 90, they can’t, but they still know yesterday’s number. “About 40 roses” in time beats “exactly 38” that nobody sees.

So keep a little time in reserve for your plan B. A plan B that starts when the time’s up is too late.`,
        cheat(
          'The clock travels along',
          'Set it: At the door, once, from how long people really wait|Pass it on: Minus your own work|Look at it: Before each expensive step|Stop: When it’s over, stop, and tell the others|Plan B: Keep some time for it|Never: A call without any limit',
        ),
      ),
    ],
  ),
  1666: lesson(
    [
      page(
        'Good morning, says the app',
        `Someone opens Posy’s app on the bus. One screen, and behind it are six services: bouquets, prices, the delivery day, “for you”, reviews and bonus points. Six teams, six kitchens. The person on the bus only sees one plate.

In an interview, this looks like a question about speed. It’s mostly a question about manners: who may keep the table waiting, and who’s allowed to be missing?`,
        mock(
          'phone Posy',
          'h Good morning\ncard Spring bouquets | from $39\ntext Delivered tomorrow\nrow Reviews | 4.8\ntext You have 120 points\nmain Send flowers',
        ),
      ),
      page(
        'Who puts the plate together?',
        `Six questions from a bus, over a shaky phone connection, or one question to somebody who sits right next to all six.`,
        flip(
          'The phone asks six times=Each question travels through the air. The phone needs to know all six services, and an old app knows them for years.',
          'A waiter asks=One trip through the air. The six short ones happen in the data center, within a millisecond each.',
          wire('Phone:0:1|Prices:1:0|Reviews:1:1|Points:1:2', '0>1 slow|0>2 slow|0>3 slow', [0]),
          wire(
            'Phone:0:1|Waiter:1:1|Prices:2:0|Reviews:2:1|Points:2:2',
            '0>1 slow, once|1>2 quick|1>3 quick|1>4 quick',
            [1],
          ),
        ),
      ),
    ],
    [
      page(
        'Six good services make a mediocre one',
        `Each of the six is fine on its own. The worst is there 98.5 percent of the time. But if the screen needs all of them, their chances multiply, and one visit in forty ends with an error. With twenty services, it would be far worse.

It’s the same with time. If each kitchen is slow one time in sixteen, and you wait for six of them, somebody’s slow on nearly every third visit. So the most important decision isn’t technical: which parts does the screen truly need?`,
        waffle('All six there:97|One missing:3'),
      ),
      page(
        'What to show if it isn’t there',
        `“If it’s quick” needs an answer to the question: and if not? Decide that for each part, with the people who design the screen.`,
        parts(
          'grid',
          'Bouquets=Must be there. If not, show the ones from an hour ago.|Prices=Must be there. Never guess a price.|Delivery day=“We’ll tell you at checkout.” Honest, and rare.|For you=Show what most people like. Nobody notices.|Reviews=Leave out the stars. Don’t show zero.|Points=Show nothing. A wrong number causes letters.',
        ),
      ),
    ],
    [
      page(
        'A waiter for each kind of guest',
        `This waiter has a name: [[backend for frontend]]. The phone gets one, and the florists’ big screen may get another, because they need different plates. It belongs to the team that builds the screen, not to the six others.

Keep it simple. A waiter who starts to cook, with rules about prices and discounts, soon becomes the big old program again that you’ve just taken apart.`,
        labels(
          'stack',
          'Ask at once=None of the six needs another one’s answer.|Set a clock=175 milliseconds, then serve what’s there.|Need little=Only bouquets and prices are worth waiting for.|Plan each gap=What does the screen show instead?|One latecomer=More than one, and the screen starts to jump.',
        ),
      ),
    ],
  ),
}
