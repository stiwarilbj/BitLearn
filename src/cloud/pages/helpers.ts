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
  strip,
  runs,
  wire,
  table,
  race,
  tiles,
  story,
  code,
  note,
  letter,
  stack,
  loop,
  labels,
} from '../../read/model.ts'

export default {
  1589: lesson(
    [
      page(
        'A helper who’s only there when needed',
        `Some days, three photos arrive at Owlbook, and on some Sundays 20,000. Each one needs a small preview. A machine for that would be bored on Tuesday and overwhelmed on Sunday.

There’s another way. You hand over a few lines of code and say when they should run: “whenever a new file turns up here”. The provider wakes a helper, the helper does this one thing, and then it’s gone. That’s a [[function]] in the cloud. People call it [[serverless]]. There are servers, of course. You just never see one, and you don’t look after any.`,
        wire(
          'Eva’s phone:0:0|Photos:1:0|Helper:2:0|Previews:2:1',
          '0>1 a photo|1>2 wakes|2>3 a preview',
          [2],
        ),
      ),
      page(
        'What can wake one?',
        `A function never runs just like that. Something has to happen first. There are more occasions than you’d think, and most of them have nothing to do with visitors.`,
        parts(
          'grid',
          'A file=Somebody uploads a photo, and it’s shrunk.|A request=Somebody opens an address, and the answer is computed.|A letter=Something’s waiting in a queue.|A time=Every night at 3, last month’s test orders are deleted.|A change=A row in the database is new, and the search index has to know.',
        ),
      ),
    ],
    [
      page(
        'The night of the endless owls',
        `Theo wrote a function that puts a small owl into the corner of each photo. It saved the result in the same bucket, next to the original. One test, one photo, off to bed.

The new photo was a new file. So it woke a helper, who put an owl on it and saved it. That was a new file, too. By morning, there were 400,000 photos, with more and more owls on them, and a bill of a few hundred dollars. Never write to the place that wakes you. It’s the most famous trap of all, and everybody falls into it once.`,
        loop('A new file|wakes a helper|who saves a file'),
      ),
      page(
        'The first one has to put on shoes',
        `If a helper has just finished, it stays around for a few minutes and can continue right away. If nobody’s there, a new one has to be woken up first, and that takes a moment.`,
        flip(
          'Warm=The helper was here a moment ago. The program is loaded, the database is connected. The answer takes 40 milliseconds.',
          'Cold=Nobody’s there. A small box is started, the program is loaded, a connection is made. Only then does the work begin. That’s called a cold start.',
          strip('work', [0]),
          strip('box|program|connection|work', [3]),
        ),
      ),
    ],
    [
      page(
        'What suits a helper',
        `A function forgets everything as soon as it’s done. What should last belongs in a bucket or a database. It also can’t work forever: after some minutes, it’s stopped. Whoever needs the same thing all day, or an hour at a stretch, is better off with a container.`,
        cheat(
          'One helper per photo',
          'Good for: Short jobs that come irregularly|Not for: Hours of work, or constant traffic|Memory: None between two runs|Output: Never where the trigger is|Cold start: The first one in a while waits longer|Keep it small: Fewer libraries, faster start|Brake: Set a limit for helpers, and an alarm for the bill',
        ),
      ),
    ],
  ),
  1590: lesson(
    [
      page(
        'The meter only runs while you’re talking',
        `A machine costs money around the clock, like a rented apartment. A function is more like a phone booth: the meter runs while you’re talking, to the millisecond. Nobody calls, nothing to pay.

What counts is the memory multiplied by the time. One gigabyte for one second costs 0.00167 cents in this course. That sounds like nothing. A million photos at two seconds each are already $33. It’s still less than most people expect.`,
        labels(
          'row',
          'Memory=how much the helper can hold|Time=from the start to the last line|Runs=how often it’s called',
        ),
      ),
      page(
        'What does a month cost?',
        `A photo takes two seconds and one gigabyte. Compare it with a small machine for $30 a month that can do the same.`,
        dial(
          'Photos a month',
          '1000|10000|*100000|1000000|10000000',
          (n) => {
            const d = (n * 2 * 0.0000167 + n * 0.0000002).toFixed(2)
            return `With {} photos a month, the helpers cost $${(+d).toLocaleString('en-US', { minimumFractionDigits: 2 })}. ${+d < 25 ? 'The machine would be more expensive, and bored most of the time.' : +d < 60 ? 'Now both cost about the same.' : 'Whoever has so much to do is better off with machines.'}`
          },
          (n) =>
            columns(`Helpers:${Math.round(n * 2 * 0.0000167 + n * 0.0000002)}|Machine:30`, ' dollars'),
        ),
      ),
    ],
    [
      page(
        'More memory, for free?',
        `You can’t choose the core. You choose the memory, and the share of a core grows along with it. At one provider, a whole core comes with 1,769 megabytes.

That leads to something strange. Double the memory, and each second costs twice as much. But the program only needs half as many seconds. So the bill stays the same, and Eva waits half as long. It works until one core is full. After that, you pay for something that your program can’t use.`,
        compare(
          'Small=512 MB for 4 seconds. That’s 2 gigabyte-seconds.',
          'Large=1,024 MB for 2 seconds. That’s 2 gigabyte-seconds, too.',
          strip('½ GB|½ GB|½ GB|½ GB'),
          strip('1 GB|1 GB'),
        ),
      ),
      page(
        'Computing or waiting?',
        `Before you turn the dial, find out what your program does all this time. Only one of the two gets faster.`,
        choose(
          'computing|waiting',
          [
            'If it’s mostly {}, give it more memory. It finishes earlier, and the cost hardly changes.',
            'If it’s mostly {} for a bank or a mail server, take as little memory as it can stand. You’re paying for the time in the waiting room.',
          ],
          (i) =>
            i ? strip('work|wait|wait|wait|wait', [0]) : strip('work|work|work|work|wait', [0, 1, 2, 3]),
        ),
      ),
    ],
    [
      page(
        'Waiting is the most expensive work',
        `The worst thing for the bill is one function that calls another and then waits for it. Now two are sitting there, and both meters are running. Better: the first one drops a letter in a queue and goes home. Whoever is next takes over from there.`,
        cheat(
          'Paid by the blink',
          'The bill: Memory × time × runs|More memory: Also a bigger share of a core|Computing: Turn it up until one core is full|Waiting: As little memory as possible|Two waiting: Never let one function wait for another|Constant traffic: Compare with a machine|Measure: Try five sizes with real photos',
        ),
      ),
    ],
  ),
  1591: lesson(
    [
      page(
        'A thousand hands at one small door',
        `At 8 pm, the newsletter goes out: 20% off all books until midnight. Within a minute, 3,000 people press “Order”. No problem, says the cloud, and wakes 1,000 helpers.

Each of them wants to write something into the database. And the database is a single, quite ordinary machine that can hold 100 conversations at once. Behind the wide gate, there’s a small door. The faster the gate lets people in, the bigger the crush in front of the door.`,
        wire('Orders:0:0|Helpers:1:0|Database:2:0', '0>1 3,000|1>2 1,000 want in', [2]),
      ),
      page(
        'What to do with the crush',
        `There are three ways to protect the small door. They cost different things, and you can combine them. At Owlbook, the first two are enough.`,
        parts(
          'stack',
          'A limit=“At most 80 helpers at once.” Simple. But without a queue, the others get turned away.|A queue=The orders wait in line, and nobody is lost. Everybody’s served, only later.|A shared pool=A few open connections are passed around. A helper only holds one while it’s really writing.|Another database=One that’s built for thousands of callers. That’s a bigger change.',
        ),
      ),
    ],
    [
      page(
        '“Thank you, we’ve got it”',
        `Does Eva have to wait until everything is written, printed and sent? No. Eva needs to know that the order has arrived. That takes milliseconds, because it only has to be placed in the queue.

Then the answer reads “Thank you, we’ve got your order”, and the rest happens in the next few minutes. In the kitchen of a restaurant, it’s no different. The waiter pins the slip to the board and doesn’t stand next to the stove. The rush gets flatter: the same work, spread over more time.`,
        runs('They come:9 5 1 - -|They’re done:3 3 3 3 3', [], true),
      ),
      page(
        'How long is the line?',
        `Three thousand orders are waiting, and each helper needs one second for each. More helpers make it shorter, as long as the database can take it.`,
        dial(
          'Helpers at once',
          '20|50|*80|100|400',
          (n) =>
            n > 100
              ? `With {} helpers, 100 get through and ${n - 100} hear the busy tone. It still takes 30 seconds, and most of the work is in vain.`
              : `With {} helpers, the last order is done after ${Math.ceil(3000 / n)} seconds. The database has ${100 - n} lines to spare.`,
          (n) => columns(`Seconds:${Math.ceil(3000 / Math.min(100, n))}`, ' s'),
        ),
      ),
    ],
    [
      page(
        'Watch the age, not the length',
        `A line with 5,000 letters can be fine, if it’s empty in a minute. A line with 12 can be bad, if the first of them has been waiting for three hours. So set the alarm on the age of the oldest letter. That’s also how long somebody has been waiting.`,
        cheat(
          'Too many helpers',
          'Find the small door: Usually it’s the database|Limit: As many helpers as it can bear, minus a few|Queue: So that those who wait aren’t lost|Pool: Share connections instead of opening new ones|Answer early: “We’ve got it” right away, the rest later|Alarm: The age of the oldest letter|Not everything: Who needs the result at once can’t wait in line',
        ),
      ),
    ],
  ),
  1592: lesson(
    [
      page(
        'Taken, but not gone',
        `When you take a letter out of a mailbox, it’s gone. If you lose it on the way home, nobody will ever know.

Queues in the cloud are more careful. A helper takes a letter, and it only becomes invisible to the others. Done? Then the helper says so, and the letter’s destroyed. If nothing’s heard for a while, the queue assumes that something has happened. The letter shows up again, and somebody else gets it. That time is called the [[visibility timeout]].`,
        note('Letter 7', 'order: 1041|pages: 24|for: Eva|hidden for: 60 s'),
      ),
      page(
        'A letter’s short life',
        `Follow one letter from the moment it arrives. Only a confirmation makes it disappear for good, and that’s on purpose.`,
        walk(
          'Arrives=It’s in the queue, and everybody can see it.|Taken=Helper A has it. For 60 seconds, it’s invisible.|Worked on=The book is being printed. That takes 45 seconds.|Confirmed=“Done!” The queue deletes the letter.|Or not=Helper A has crashed. After 60 seconds, the letter is there again.',
          (i) => strip(['visible', 'hidden', 'hidden', 'deleted', 'visible'][i], i === 3 ? [0] : []),
        ),
      ),
    ],
    [
      page(
        'Eva gets two books',
        `Hide a letter for 30 seconds, although printing takes 45, and this happens: helper A is still printing when the letter turns up again. Helper B takes it and prints it, too. Two books, one payment.

If you hide it for an hour, that can’t happen. But then nobody notices for an hour that helper A crashed after two seconds. A good value is several times the usual duration. Whoever isn’t sure how long it’ll take can ask for more time now and then: “I’m still working on it.”`,
        runs('Helper A:7 7 7 - -|Helper B:- - 7 7 7', [2], true),
      ),
      page(
        '“At least once”',
        `Most queues promise that every letter is delivered at least once. They don’t promise that it’s only once. That sounds careless, but it has a good reason.`,
        choose(
          'at most once|at least once',
          [
            'A queue that delivers {} forgets a letter as soon as it’s been handed over. If the helper crashes, the order is lost. Good for things like “somebody’s typing”.',
            'A queue that delivers {} repeats whenever it’s in doubt. Nothing’s lost, but some come twice. Good for everything that matters, as long as you’re prepared for it.',
          ],
          (i) => columns(i ? 'Lost:0|Twice:4' : 'Lost:4|Twice:0', ' of 1,000', 'made-up numbers'),
        ),
      ),
    ],
    [
      page(
        'Do it twice, and it’s done once',
        `You can’t get rid of double letters. You can make them harmless. “Set the status to printed” may happen three times, and nothing goes wrong. “Print another book” may not. So give each order a number, and write down which numbers are done. That’s called [[idempotent]].`,
        cheat(
          'Out of sight',
          'Hidden for: Several times the usual duration|Takes longer: Ask for more time while you’re working|Confirm: Only at the very end|Double: Will happen. Plan for it|Order number: Look it up, then act|Safest: Let the database refuse the second one|In order: Only if you ask for it, and it’s slower',
        ),
      ),
    ],
  ),
  1593: lesson(
    [
      page(
        'One letter holds up the whole street',
        `A photo with a broken file name got into the queue on Friday. The helper opened the letter and crashed. The letter came back. The next one opened it and crashed.

On Monday, this one letter had been tried 9,000 times. And behind it, thousands of others were waiting, because the helpers were busy crashing. A letter like that is called a [[poison message]]. Trying again helps when the network is down for a moment. It never helps if the letter itself is broken.`,
        runs('Queue:☠ 8 9 10 11|Helper 1:☠ ☠ ☠ ☠ ☠|Helper 2:☠ ☠ ☠ ☠ ☠', [], true),
      ),
      page(
        'Hiccup or broken?',
        `Before you try something again, ask what kind of mistake it was. The two need opposite answers, and from the outside they look the same.`,
        flip(
          'Hiccup=The network was gone for a second, or the database was busy. In a moment, it works. So wait briefly and try again, a little longer each time.',
          'Broken=The file is empty, the address doesn’t exist, the price is missing. It’ll fail the same way tomorrow. So put it aside and tell somebody.',
          strip('✗|wait|✗|wait|✓', [4]),
          strip('✗|✗|✗|aside', [3]),
        ),
      ),
    ],
    [
      page(
        'The box for hopeless cases',
        `Every post office has a shelf for letters that can’t be delivered. A queue can have one, too. You say: “If it has been tried five times, put it in there.” The shelf is called a [[dead-letter queue]].

Then the line keeps moving. The letter isn’t lost, though. It’s lying there with everything that was in it. Somebody finds the mistake on Monday, repairs the program, and sends the letters back into the normal queue. The shelf is only worth something if a bell rings when the first letter arrives.`,
        wire('Queue:0:0|Helper:1:0|Done:2:0|Shelf:1:1', '0>1 up to 5 tries|1>2 fine|1>3 hopeless', [3]),
      ),
      page(
        'Bundles save trips',
        `Helpers often don’t take one letter, but ten at a time. That’s cheaper. One broken letter then makes ten go back.`,
        dial(
          'Letters in a bundle',
          '1|5|*10|50',
          (n) =>
            `With {} in a bundle, 1,000 letters need ${1000 / n} trips. If one is broken and the helper only says “it went wrong”, ${n - 1} healthy ones go back with it.`,
          (n) => columns(`Trips:${1000 / n}|Sent back with it:${n - 1}`),
        ),
      ),
    ],
    [
      page(
        'Say which one it was',
        `The helper can report exactly which letters of the bundle went wrong. It’s one more line of code. Without it, one broken letter takes healthy ones along to the shelf, and somebody has to sort them out by hand.`,
        cheat(
          'Broken letters',
          'Hiccup: Try again, with growing pauses|Broken: Put it aside after 3 to 5 tries|Shelf: With a bell, or else nobody looks|Bundles: Report exactly which ones failed|Keep them: At least two weeks, so there’s time|Send back: Only after the mistake is repaired|Careful: What’s in there may be private',
        ),
      ),
    ],
  ),
  1594: lesson(
    [
      page(
        'Don’t call everybody yourself',
        `Somebody has paid. Now the printer has to know, and the mail program, the points program, the warehouse and the statistics. If the shop calls all five, it knows all five. If one of them is broken, the shop hangs. And if a sixth one comes along, somebody has to change the shop.

Turn it around. The shop calls out into the room: “Order 1041 has been paid!” Whoever is interested listens. The shop doesn’t know who’s there, and it doesn’t care. Such a message is called an [[event]].`,
        compare(
          'Call each one=The shop knows five programs and waits for them.',
          'Call it out=The shop says one sentence and carries on.',
          strip('shop|print|mail|points|stock'),
          strip('shop|“paid!”', [1]),
        ),
      ),
      page(
        'Order or event?',
        `Both are small messages, and they’re easily confused. The difference lies in who’s responsible for what comes next, the sender or the listener.`,
        choose(
          'order|event',
          [
            'With an {}, one sender wants something from one receiver: “Print book 1041!” It goes into a queue, and exactly one helper takes care of it.',
            'With an {}, the sender only says what has happened: “1041 has been paid.” Zero, one or ten listeners may do something with it.',
          ],
          (i) =>
            i
              ? wire('Shop:0:0|Printer:1:0|Mail:1:1', '0>1 paid!|0>2 paid!', [0])
              : wire('Shop:0:0|Queue:1:0|Printer:2:0', '0>1 print it!|1>2 yours', [2]),
        ),
      ),
    ],
    [
      page(
        'Somebody in the middle sorts them',
        `So that not everybody has to hear everything, there’s a hub in the middle, the event bus. Each listener leaves a rule there: “only paid orders above $200, please”. The hub compares every event with every rule, and hands out copies.

It’s wise to put a queue between the hub and each listener. If the points program is down for an hour, its letters are waiting for it. And the other listeners don’t notice anything.`,
        wire('Shop:0:0|Bus:1:0|Queue 1:2:0|Queue 2:2:1', '0>1 paid!|1>2 rule fits|1>3 rule fits', [1]),
      ),
      page(
        'What’s in such a message?',
        `It’s only a few lines long. But everybody who listens depends on them, so they’re planned well and changed very carefully.`,
        walk(
          'Kind=“order.paid”: something that has happened, so it’s in the past tense.|Number=Each event has its own. That’s how you recognize a double one.|Time=When it happened, not when it was read.|Contents=The order number and the amount. As much as necessary, no more.|Version=“2”: if fields change, the old listeners can still tell.',
          (i) =>
            code(
              'kind: order.paid\nid: e-90412\ntime: 2026-12-20 20:01\norder: 1041, total: 45\nversion: 2',
              [i],
            ),
        ),
      ),
    ],
    [
      page(
        'The price of silence',
        `If you call somebody directly, you notice when nobody answers. An event disappears without a sound if no rule fits. A single typo is enough. And who does what when somebody pays isn’t written down in one place anymore. So keep a list of all events, and who’s listening.`,
        cheat(
          'Tell everyone once',
          'Event: What has happened, in the past tense|Order: What somebody should do. One receiver|Rule: Which events a listener wants|Queue behind it: So that nobody misses anything|No match: No error. Count what arrives|List: All events, with sender and listeners|Change: Add fields, but don’t rename any',
        ),
      ),
    ],
  ),
  1595: lesson(
    [
      page(
        'Halfway is the worst place',
        `An order has four steps: reserve paper, take the money, print, order the parcel. What if the third one fails? The paper’s reserved, the money’s gone, and there’s no book. Nobody has made a mistake, and still everything is wrong.

In a single database, you’d take everything back with one word. Here, however, four different programs are involved, and one of them is a bank. So the way back has to be a recipe, too: for each step, one that undoes it. This is called a [[saga]].`,
        runs('Paper:kept kept kept kept free|Money:- paid paid back back|Book:- - ✗ - -', [], true),
      ),
      page(
        'Forward, and back again',
        `Go along with an order on a bad day. The printer’s broken, and it stays that way. Watch how each note gets used on the way back.`,
        walk(
          'Reserve=Paper for 24 pages is put aside. Note: “give it back”.|Take the money=$45 are charged. Note: “pay it back”.|Print=It fails. Two more tries, both fail.|Pay it back=The last note first. Eva gets the $45 back.|Give it back=The paper’s free again. Nothing is left behind.',
          (i) =>
            stack(
              ['paper', 'paper|money', 'paper|money|print ✗', 'paper', 'nothing'][i],
              i === 2 ? 2 : 0,
            ),
        ),
      ),
    ],
    [
      page(
        'Who remembers where we were?',
        `The workflow runs somewhere, too. If that machine dies between step two and step three, somebody has to know that the money’s already been taken. Otherwise, a new one starts from the beginning and takes it again.

So every finished step gets written down before the next one begins. Services for workflows do that for you. You describe the steps, and the service remembers where each order is. It can wait for a second or for three weeks, and waiting costs nothing.`,
        note(
          'Order 1041',
          'reserve paper: done 8:01|take $45: done 8:02|print: started 8:02|order the parcel: open',
        ),
      ),
      page(
        'One conductor, or none?',
        `There are two ways to connect the steps. In small systems, you hardly notice the difference. In large ones, it’s all that people argue about.`,
        flip(
          'A conductor=One workflow knows all the steps and calls them in order. You can see at any time where an order is. But everything depends on this one recipe.',
          'Dancers=Each step listens for the one before: “money taken” makes the printer start. Nobody knows the whole dance. New steps are easily added, and mistakes are hard to find.',
          wire('Recipe:1:0|Paper:0:1|Money:1:1|Print:2:1', '0>1 first|0>2 then|0>3 last', [0]),
          wire('Paper:0:0|Money:1:0|Print:2:0', '0>1 done!|1>2 done!'),
        ),
      ),
    ],
    [
      page(
        'What can’t be undone comes last',
        `A payment can be reversed, and a reservation as well. A printed book can’t be unprinted, and a mail can’t be unsent. So put such steps at the end, when hardly anything can go wrong anymore. And each step has to be able to stand being called twice, the way back included.`,
        cheat(
          'A recipe with steps',
          'Each step: With a way back|Back: The last one first|Notes: Write down each finished step|Hiccup: Try again, before you turn around|Can’t be undone: As late as possible|Twice: Every step has to bear it|Many steps: Take a conductor|Two steps: An event is enough',
        ),
      ),
    ],
  ),
  1596: lesson(
    [
      page(
        'Sunday evening, once more',
        `Now all the pieces come together. A photo book is ordered on a phone, and three days later it’s on a shelf in Vienna. In between, there isn’t one big program. There are five small ones that don’t know each other.

Each one takes something, does its part and puts it down for the next. If one stands still, the others continue, and the letters pile up in front of it. Where they pile up, that’s where the problem is. You can hardly ask for more from a system.`,
        wire(
          'Phone:0:0|Queue:1:0|Pages:2:0|Shelf:2:1|Printer:1:1',
          '0>1 order|1>2 80 at once|2>3 unreadable|2>4 each only once',
          [1],
        ),
      ),
      page(
        'Four questions for every arrow',
        `Draw the way of an order, and then ask the same four questions for each arrow. That’s how you find the weak spots before Sunday does.`,
        parts(
          'grid',
          'What if it’s too much?=Is there a queue in between, or are people turned away?|What if it comes twice?=Does somebody notice, or are two books printed?|What if it’s broken?=Is it put aside, and does a bell ring?|What if it takes long?=Who finds out, and how?',
        ),
      ),
    ],
    [
      page(
        'One number for the whole way',
        `Eva writes: “Where’s my book?” In five programs, there are five diaries, with thousands of lines each. How do you find Eva’s?

Give each order a number right at the start, and pass it along at every station. Each program writes it into each line of its diary. Then one search is enough, and the whole journey is in front of you, minute by minute. If you only think of that when something’s missing, it’s too late.`,
        table('Minute,Station,Order/8:01,upload,1041/8:01,queue,1041/8:04,pages,1041/8:06,print,1041'),
      ),
      page(
        'Is it worth it for ten orders a day?',
        `Five small programs with queues in between are more work than one. Not everybody needs that right away, and most people never do.`,
        choose(
          'ten|a thousand|a hundred thousand',
          [
            'With {} orders a day, take one small program and a database. It can be understood in an afternoon.',
            'With {} orders a day, take out what’s slow: making the pages goes behind a queue. The rest may stay together.',
            'With {} orders a day, separate stations are worth it. Each one grows by itself, and different people look after them.',
          ],
          (i) =>
            strip(['one program', 'shop|queue|pages', 'shop|queue|pages|queue|print'][i], i ? [1] : []),
        ),
      ),
    ],
    [
      page(
        'What Ida wrote on the wall',
        `After the big Sunday, a sheet of paper hung in Owlbook’s kitchen. It’s short, and every line on it once cost somebody a night. You could hang it up in your own kitchen.`,
        cheat(
          'From phone to bookshelf',
          'Answer early: “We’ve got it”, and work later|Queue: In front of everything that’s slow or small|Limit: As many helpers as the next one can bear|Twice: Look up the number before you act|Broken: Set it aside, and ring the bell|One number: From the phone to the shelf|Alarm: How old is the oldest letter?',
        ),
      ),
    ],
  ),
}
