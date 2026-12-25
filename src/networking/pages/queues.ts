import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  cheat,
  compare,
  story,
  topo,
  columns,
  table,
  talk,
  lines,
  runs,
  note,
  tiles,
  lengths,
  buffer,
  strip,
} from '../../read/model.ts'

export default {
  1353: lesson(
    [
      page(
        'Slow can mean two things',
        `“The network is slow.” Nearly every conversation about networks begins with this sentence, and it's no help at all. A pipe can be slow because it's thin. Or it can be slow because it's long. A thin pipe is fixed with a thicker one. For a long pipe, that does nothing.

How much fits through per second is called [[bandwidth]]. How long a single bit is on its way is [[latency]]. If you keep these two apart, you'll understand half of all complaints.`,
        compare(
          'Thin and short=Your first bit arrives at once. Your last one takes forever.',
          'Thick and long=Nothing for a while. Then everything at once.',
        ),
      ),
      page(
        'Four places where time gets lost',
        `A packet spends its time on four things, and each one has another cause. If you know which one is the largest, you know what to do.`,
        parts(
          'row',
          'Pushing it out=All bits have to get onto the cable, one after the other. Depends on packet size and line speed.|Traveling=Light in glass covers 200 km per millisecond. Depends on nothing but distance.|In line=Others were there first. Changes from moment to moment.|Looking it up=The router reads the address and picks a way. Hardly counts today.',
        ),
      ),
    ],
    [
      page(
        'A van full of disks',
        `Load a thousand disks with 20 terabytes each into a van and drive 600 kilometers. After seven hours, you've moved 20 petabytes. That's over 6 terabits per second, more than nearly any line you could rent. The bandwidth of the van is breathtaking.

But try to play a game over it. Your first click arrives after seven hours. Cloud providers do move huge archives by truck for this very reason, and nobody would think of making a phone call that way.`,
        table(
          'How,Per second,First bit arrives/Fast fiber line,10 gigabits,after 3 ms/Van full of disks,6300 gigabits,after 7 hours',
        ),
      ),
      page(
        'When faster stops helping',
        `A packet has to go 600 kilometers. Make the line faster and see how the journey shrinks, until it doesn't.`,
        dial(
          'Line speed',
          '1|10|100|1000',
          (n) => {
            const send = 36 / n
            return `At {} Mbit/s, pushing the packet out takes ${send < 1 ? send.toFixed(2) : send} ms in total. The distance takes 3 ms, as always.`
          },
          (n) => columns(`Pushing it out:${36 / n}|Traveling:3`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'What to do about each of them',
        `Now you can turn the complaint into a question. Do large files take long, or does each click take long? With large files, the line is too thin or shared by too many. With clicks, the way is too long, or something stands in line.

In a home with a modern line, bandwidth hasn't been the problem for years. A website feels slow since its server is far away and your browser has to ask it thirty times.`,
        cheat(
          'Slow, but where?',
          'Pushing it out: Faster line, smaller data|Traveling: Move the server closer, ask less often|In line: Less load, a better order, smaller buffers|Looking it up: Forget it, it’s microseconds',
        ),
      ),
    ],
  ),
  1354: lesson(
    [
      page(
        'The question from the telephone office',
        `Copenhagen, 1909. In the telephone office, operators connect calls by hand. The company wants to know how many operators it needs, so that nobody waits too long. Agner Krarup Erlang, a mathematician, takes on the problem and finds that chance has rules.

Calls come at random, but how they pile up can be calculated. That was the beginning of the science of waiting in line. Today, it plans hospitals, supermarkets and every router.`,
        talk(
          'Company: On average, there’s one free operator. Isn’t that enough?|Erlang: On average, yes. But callers don’t arrive on average.',
        ),
      ),
      page(
        'What does 90% busy mean?',
        `A router that's 90% busy has nothing to do for 10% of the time. That sounds comfortable. But packets don't arrive evenly. They come in clumps, and while a clump is being worked off, the next one is already there.`,
        dial(
          'Load',
          '50|80|90|95|99',
          (n) =>
            `At {}% load, a packet waits as long as ${n === 50 ? 'one other takes' : n / (100 - n) + ' others take'}. ${n < 60 ? 'Hardly worth mentioning.' : n < 85 ? 'Still fine.' : n < 96 ? 'You start to feel it.' : 'And one small rush haunts you for a long time.'}`,
          () => columns('50%:1|80%:4|90%:9|95%:19|99%:99', '', 'Average wait, counted in packets'),
        ),
      ),
    ],
    [
      page(
        'The last few percent are the expensive ones',
        `From 50 to 80 percent, the wait grows from one packet to four. From 90 to 99, it grows from nine to ninety-nine. The curve doesn't rise evenly. It's flat for a long time and then goes up like a wall.

That's why “it's only 92% full” isn't good news. And it's why a small improvement can work wonders on a nearly full line. If you take away just five percent of the traffic, the wait may be cut in half.`,
        lines('Wait:1 1.2 1.5 1.9 2.3 3 4 5.7 9 19 49', 'Load, from 50% to 98%', 'Wait'),
      ),
      page(
        'Is it the load or is it chance?',
        `Both of these lines are 90% busy, and both send nine packets in the same time. One of them has no waiting at all.`,
        flip(
          'In step=Packets arrive at fixed intervals, like a drip. Each one is done before the next one comes. Nobody ever waits.',
          'At random=The same number of packets, but in clumps and gaps. The gaps are lost, and the clumps pile up.',
          strip('1|2|3|4|5|6|7|8|9|-', [0, 1, 2, 3, 4, 5, 6, 7, 8]),
          strip('1|2|3 4 5|-|-|6|7 8 9|-|-|-', [2, 6]),
        ),
      ),
    ],
    [
      page(
        'What planners make of it',
        `So nobody plans for 100%. Many network teams order more capacity when a line reaches 50 to 70% in its busiest hour. They also look at short intervals. An average over five minutes can say “40%”, while the line was completely full for ten seconds of it.

The rule isn't only for routers. It applies to everything that people or packets line up for, such as the only elevator, the one colleague who knows everything, and your calendar.`,
        cheat(
          'Waiting in line',
          'Up to 70%: Hardly any waiting|At 80%: Four ahead of you|At 90%: Nine|At 95%: Nineteen|The cause: Chance, not work|The cure: Some air, or a more even flow',
        ),
      ),
    ],
  ),
  1355: lesson(
    [
      page(
        'Everything is fine until somebody uploads',
        `In 2010, Jim Gettys was at home copying a large file when his Internet became unusable. Gettys had helped write the HTTP standard and knew what to measure. A ping took up to 1.2 seconds instead of a few milliseconds. The line wasn't broken. It was simply busy, and yet nothing worked anymore.

The culprit sat in nearly every home router. Memory had become cheap, so manufacturers had built in huge buffers. No packet should be lost! It was well meant.`,
        lines(
          'Ping:20 21 20 22 60 180 420 800 1200 1100 1200 1150',
          'Seconds, with an upload from the fourth on',
          'ms',
        ),
      ),
      page(
        'A line that never gets shorter',
        `A buffer is a waiting room in front of the slow line. It's supposed to catch small rushes. But a TCP sender goes faster and faster until something gets lost. That's how it finds out how much fits.`,
        walk(
          'Send=The upload goes faster and faster. The line is full now, and the buffer begins to fill.|No sign=Nothing is lost, because there’s so much room. So the sender goes even faster.|Full=After seconds, the buffer is full, and one packet drops. Now the sender slows down a little.|Stuck=The buffer never gets empty again. Every other packet, even your call, stands at the end of this line.',
        ),
      ),
    ],
    [
      page(
        'How long is a megabyte?',
        `The size of a buffer in bytes says nothing. What counts is how long the line needs to empty it. One megabyte at 1,000 Mbit/s is gone in 8 milliseconds. At 10 Mbit/s, it takes 800.

And that's the trap. The same router is sold to people with fast and slow lines, and the slow direction is usually the upload. There's no right size that fits all of them.`,
        lengths(
          'At 1000 Mbit/s:8|At 100 Mbit/s:80|At 10 Mbit/s:800',
          ' ms',
          'How long one megabyte in the buffer makes everybody wait',
        ),
      ),
      page(
        'Good lines and bad lines',
        `A line of waiting packets isn't bad in itself. It depends on whether it goes away again. The method [[CoDel]] from 2012 makes that its only question.`,
        flip(
          'A good line=Forty packets arrive at once. After 20 milliseconds, all of them are gone. Leave it alone, that’s what the buffer is for.',
          'A bad line=For a tenth of a second, nobody has waited less than 5 milliseconds. This line isn’t catching a rush, it just lives here. Drop one packet, and the sender gets the hint.',
          columns('Now:40|10 ms:22|20 ms:3|30 ms:0'),
          columns('Now:40|10 ms:38|20 ms:41|30 ms:39'),
        ),
      ),
    ],
    [
      page(
        'What you can do at home',
        `The repair is a good example of how a little well-timed bad news helps everybody. You don't need more bandwidth. You need a router that watches the waiting time, and gives each connection its own line.

Many newer routers can do this. The setting is called SQM, “smart queues” or fq_codel. You'll tell them how fast your line is, and the ping stays calm while the video uploads. An online test for “bufferbloat” shows you in a minute whether it's worth it.`,
        cheat(
          'Bufferbloat',
          'Sign: Everything’s fine until somebody uploads|Cause: Buffers that are too large for a slow line|Wrong cure: Order more bandwidth|Right cure: Smart queues in the router|Test: Ping while the line is busy',
        ),
      ),
    ],
  ),
  1356: lesson(
    [
      page(
        'The ambulance in the traffic jam',
        `Your phone call needs almost nothing, about a hundredth of the line. But it needs it *now*. A download needs all it can get, and it doesn't care whether it's done at 8:00 or 8:01. In a simple router, both stand in the same line, first come, first served.

So a tiny voice packet waits behind sixteen fat packets of the download. The line isn't too slow for your call. It's just in the wrong order.`,
        topo(
          'phone Call:0:0|laptop Download:0:1|router Router:1.5:0.5*|net Internet:3:0.5',
          'Call-Router:tiny*|Download-Router:huge x|Router-Internet',
        ),
      ),
      page(
        'Three ways to choose the next one',
        `When a line is free, the router picks the next packet from those that are waiting. How it picks is its whole character.`,
        choose('who came first|who’s most important|everybody in turn', [
          'It takes {}. Simple and seemingly fair. But whoever puts sixteen packets in the line gets sixteen turns.',
          'It takes {}. The call is always at the front. If there’s a lot of important traffic, the rest starves.',
          'It takes {}. Each connection has a line of its own. Small ones are done quickly, and big ones share what’s left.',
        ]),
      ),
    ],
    [
      page(
        'Who decides what’s important?',
        `Each packet has a small field in its header where the sender can write how important it is. It's an honest idea with an old problem. If it helps to call yourself important, everybody will do it.

Inside a company, it works, because the company controls who writes what. On the open Internet, nobody believes the field, and most networks erase it at the border. What's written on a package is a request, not a right.`,
        tiles(
          'Inside a company=The phones write it, and the switches trust the phones|At the border=Erased or rewritten, since anybody could claim it|In your home=Your router decides by itself, and that’s safest',
        ),
      ),
      page(
        'Fair without any labels',
        `Taking turns has a wonderful side effect. No one has to say how important they are. A call sends one packet every 20 milliseconds, so its line is always empty, and it's the next one in line right away.`,
        race(
          'One line for all:25.3|In turns:0.8',
          'ms',
          'The call’s longest wait on a line with 10 Mbit/s and a download',
        ),
      ),
    ],
    [
      page(
        'When order can’t help anymore',
        `Order only decides who waits. It doesn't create room. If calls alone need more than the line can carry, no rule helps, and you need more line or fewer calls.

That's also why these rules do nothing most of the time. If the line isn't full, nobody waits, and it doesn't matter who's first. They matter in the few seconds of a rush, and those are the seconds that people remember.`,
        cheat(
          'Who goes first?',
          'First come: Big senders win|Importance: Good if you control the labels|In turns: Fair without labels|Always: Limit the important ones, or the rest starves|Remember: Order doesn’t make room',
        ),
      ),
    ],
  ),
  1357: lesson(
    [
      page(
        'How do you limit somebody fairly?',
        `A customer has paid for 10 megabits per second. How do you enforce that? You could let through one packet every so often and drop the rest. But people don't use a line evenly. They read for a minute, then send a photo, and then read again.

A hard limit punishes exactly these people. They hardly use the line, and in the one second when they need it, it's slow.`,
        columns(
          'Read:0|Read:1|Photo:16|Read:0|Read:1|Read:0',
          ' Mbit',
          'What a normal person sends, second by second',
        ),
      ),
      page(
        'Save up, then spend',
        `The solution is a bucket. Tokens drip into it at a steady pace, and each packet costs some. Who sends nothing for a while saves up and may send a lot at once later.`,
        walk(
          'Filling=Ten tokens drip in per second, one for each megabit. When the bucket is full, the rest runs over.|Waiting=You’re reading. The bucket is full with 16 tokens.|Photo=You send 16 megabits at once. All tokens are there, so all of it goes through immediately.|Empty=Now you’d have to wait for new ones. On average, you never get more than 10 per second.',
          (i) =>
            buffer(
              'Bucket:' +
                [
                  'TTTTTT----------:6 tokens',
                  'TTTTTTTTTTTTTTTT:full',
                  '----------------:all spent',
                  'TTT-------------:3 tokens',
                ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two numbers say it all',
        `A bucket has two settings, and they mean very different things. The refill says what you get in the long run. The size says how generous you are to somebody who's been quiet.

You'll meet both everywhere, usually under the names *rate* and *burst*. Lines, clouds, printers and nearly every service on the web with a limit use this same bucket.`,
        table(
          'Refill,Bucket,What it feels like/10,1,Everything is slow/10,16,Clicks and photos fly by/10,600,A whole minute of film at once',
        ),
      ),
      page(
        'Drop it or let it wait?',
        `And if the bucket is empty? Then there are two schools. Providers like the first one, and your own router should use the second.`,
        flip(
          'Drop=What has no token is thrown away. Easy, needs no memory. But TCP takes the loss for a jam and slows down more than necessary.',
          'Let it wait=The packet waits until its token has dripped in. Nothing is lost, and everything leaves evenly. But waiting packets need room, and you know what happens with too much room.',
        ),
      ),
    ],
    [
      page(
        'A strange kind of slow',
        `If you know the bucket, you'll recognize it. A download starts at a dazzling speed and drops to a tenth after a few seconds, always at the same point. That isn't a fault. The bucket was full, and now it's empty.

Small cloud servers behave like this, too. They're fast in every short test and slow under constant load. So if you measure something with a bucket in it, measure for longer than the bucket lasts.`,
        lines('Speed:95 95 95 95 60 10 10 10 10 10 10 10', 'Seconds', 'Mbit/s'),
      ),
    ],
  ),
  1358: lesson(
    [
      page(
        'Everybody brakes at once',
        `A buffer is full. The next packet that arrives is thrown away, and the one after that as well, no matter whose it is. In this one moment, twelve different senders all lose something. All twelve slow down. The line gets empty. Then all twelve speed up again together, until the next moment comes.

You know this from the highway. There's no accident, there's no reason, and still everybody drives in waves.`,
        lines('In line:20 55 90 100 30 60 95 100 35 65 95 100 30 60 90 100', 'Time', 'Buffer, % full'),
      ),
      page(
        'A small hint at the right time',
        `Things get calmer if the router doesn't wait for the last moment. When the line starts to grow, it gives a hint to one sender, chosen by chance.`,
        walk(
          'Growing=The buffer is a fifth full. Nothing bad has happened yet.|Pick one=The router picks a random packet. Big senders have more packets in the line, so they get picked more often.|Hint=This one sender slows down. The other eleven don’t notice a thing.|Calm=The line stops growing. If it doesn’t, the router picks more often.',
        ),
      ),
    ],
    [
      page(
        'A mark instead of a loss',
        `At first, there was only one way to give a hint. You had to throw the packet away. That's odd when you think about it. It has traveled across half the world, arrives safely, and you destroy it to say something.

Since 2001, there's been a better way, two bits in the IP header. The router sets them, the packet goes on, and the receiver tells the sender, “somebody on the way is getting nervous”. That's called [[ECN]].`,
        table(
          'Bits,Meaning/00,I don’t understand marks/01 or 10,You may mark me/11,It’s getting full here',
        ),
      ),
      page(
        'Why did it take twenty years?',
        `The idea was good, the standard was finished, and hardly anybody used it. Everyone had a good reason not to be the first.`,
        parts(
          'stack',
          'Servers=Why should we ask for marks if no router sets them?|Routers=Why should we set marks if no computer asks for them?|Old boxes=Some firewalls dropped packets with these bits, because they had never seen them.|The turn=Phones began to use it by default, and data centers used it internally. Then it spread.',
        ),
      ),
    ],
    [
      page(
        'Little and often',
        `The newest version goes one step further. A sender today cuts its speed sharply for a single mark, so marks have to be rare. Why not the other way around? Mark early and often, and let each sender react only a tiny bit.

That's the idea behind L4S, a standard from 2023. The line hardly wobbles anymore, and waiting drops to about a millisecond. A large American cable provider had brought it to over ten million homes by January 2026.`,
        cheat(
          'Say it early',
          'Too late: Buffer full, everybody brakes together|Better: One hint early, to one sender|Even better: Mark it instead of throwing it away|Newest: Many small hints, many small reactions',
        ),
      ),
    ],
  ),
  1359: lesson(
    [
      page(
        'A steady voice on a bumpy road',
        `When you talk, your phone sends a small packet every 20 milliseconds, as regular as a clock. On the way, some of them stand in line, and others don't. So they arrive in fits and starts: two at once, then nothing, then one. This unevenness is called [[jitter]].

If the other phone played each packet the moment it arrived, you'd sound like a broken record. The average delay isn't the problem. The *difference* is.`,
        runs('Sent:1 1 1 1 1 1 1 1|Arrives:0 2 1 0 0 3 1 0', [], true),
      ),
      page(
        'Wait a little, on purpose',
        `The trick is to be late on purpose. The receiver holds the first packet back for a moment and then plays all of them at an even pace. Stragglers have time to catch up.`,
        dial(
          'Hold back',
          '0|20|60|100|300',
          (n) =>
            `Holding back {} ms, ${{ 0: 'nearly every word is cut. Even the smallest delay is too much', 20: 'about half of the late words still make it', 60: 'one word in 16 is missing', 100: 'every word is there, and nobody notices the wait', 300: 'every word is there, but you keep interrupting each other' }[n]}.`,
          (n) => columns(`Network:45|Held back:${n}|Together:${45 + n}|Limit:150`, ' ms'),
        ),
      ),
    ],
    [
      page(
        'Too late is the same as lost',
        `For a file, a late packet is a bit annoying. For a voice, it's worthless. Its moment has passed, and the sentence has moved on. So calls don't ask for lost packets again. By the time the answer came, nobody would need it.

Instead, the phone fills the gap. It repeats the last sound and fades it out, or guesses how the sound went on. With one missing packet, you hear nothing. With five in a row, you hear a robot.`,
        strip('Good|mor|ning|?|to|you', [3], 'plays|plays|plays|filled in|plays|plays'),
      ),
      page(
        'Why a film doesn’t have this problem',
        `A film has to be smooth as well, and yet it copes with the worst Wi-Fi. The difference is that nobody's answering.`,
        flip(
          'A film=Loads 30 seconds ahead. Even a gap of ten seconds goes unnoticed. You only pay once, at the start.',
          'A call=May hold back 100 milliseconds at most. Beyond that, both start talking at the same time, apologize, and do it again.',
          buffer('Ready:FFFFFFFFFF--:30 seconds'),
          buffer('Ready:F-----------:0.1 seconds'),
        ),
      ),
    ],
    [
      page(
        'A number that adjusts itself',
        `What's the right time to hold back? In a quiet network, 20 milliseconds are enough. In a train, 200 may be too few. So good call apps don't choose a number once. They keep measuring how shaky it is, and shift between two sentences, where a slightly longer pause goes unnoticed.

If your call sounds choppy, a faster line rarely helps. Look for whatever is making the network shaky, usually a full buffer or bad Wi-Fi.`,
        cheat(
          'Calls and shaky networks',
          'Up to 150 ms: Feels like being in the same room|Over 400 ms: Like a satellite phone|Late: The same as lost|Hold back: As little as possible, as much as needed|Never: Ask again for a lost word',
        ),
      ),
    ],
  ),
  1360: lesson(
    [
      page(
        'Ten o’clock, and everything freezes',
        `An office has a line with 100 megabits. Every day at 10, all 25 people join a video meeting from their desks. Since Monday, pictures have been freezing and voices breaking up. The provider says that the line is fine.

It is. On Monday, somebody set up a new backup that sends 350 gigabytes to the cloud, starting at 9. Nobody connected the two, since the backup is “just something in the background”.`,
        story(
          '8:00 Quiet=Everybody reads their mail. The line is almost empty.|9:00 Backup=It takes all it can get, as programs do.|10:00 Meeting=25 people need 75 megabits. They get half.|10:05 Anger=“The Internet is down!”',
        ),
      ),
      page(
        'Put the pieces together',
        `You now know four tools, and each one would do something here. They aren't equally good, so try to find the weak spot of each before you read about it.`,
        parts(
          'grid',
          'More line=Helps until the backup grows. It takes whatever is there.|A limit=The bucket keeps the backup at 40 megabits. But then it isn’t done by morning.|Another time=At night, the line is free. If really nobody works then.|An order=The backup goes last, always. It takes what’s left over, day and night.',
        ),
      ),
    ],
    [
      page(
        'Calculate before you decide',
        `It always pays to do the numbers first. The backup has 350 gigabytes, which is 2.8 million megabits. At 100 megabits per second, that takes nearly 8 hours, if nobody else needs anything. If you limit it to half, it takes almost 16.

So “just run it at night” is tight. And there's something that nobody mentioned at first: at 23:00, fifteen people talk to the office in Tokyo.`,
        note(
          'What the backup needs',
          '350 gigabytes:2.8 million Mbit|At 100 Mbit/s:7.8 hours|At 50 Mbit/s:15.6 hours|A whole night:13 hours',
        ),
      ),
      page(
        'Which rule would you write down?',
        `Routers are set up once and then forgotten. So a rule should still be right when nobody remembers why it was made.`,
        choose('at 19:00|at most 50 Mbit/s|only what’s left over', [
          'The backup runs {}. Good, until somebody has a meeting at night, or the clocks change.',
          'The backup gets {}. The meeting is still squeezed a bit, and most of the line lies idle at night.',
          'The backup gets {}. In a rush, it steps back, and at night, it uses everything. No clock is needed.',
        ]),
      ),
    ],
    [
      page(
        'The best rule describes what you want',
        `A time and a limit describe *how* you think you'll reach your goal. An order describes the goal itself: people first, copies later. That's why it survives new meetings, larger backups and faster lines.

It only works if the router recognizes the backup. Give it an address or a mark of its own. And then test it with both of them running, because that's the one situation you built it for.`,
        cheat(
          'Sharing a line',
          'First: Measure who uses it, and when|Then: Do the math, with room to spare|Order: People before copies|Recognize: Mark the backup, don’t guess|Test: While it’s crowded, not on a quiet evening',
        ),
      ),
    ],
  ),
}
