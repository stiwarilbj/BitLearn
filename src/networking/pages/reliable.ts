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
  lanes,
  columns,
  table,
  talk,
  lines,
  formula,
  lengths,
  header,
  strip,
  buffer,
  term,
} from '../../read/model.ts'

export default {
  1361: lesson(
    [
      page(
        'Every byte has a number',
        `IP promises nothing. Packets may get lost, arrive twice or overtake each other. On top of this, TCP builds something you can rely on, and the first tool is as simple as it gets. It numbers everything. Not the packets, but each single byte.

The receiver answers with one number, too: “I have everything up to 3,000.” If the next receipt says 3,000 as well, something is missing. It's as if you called out the page number while someone reads a manuscript to you over a bad line.`,
        lanes(
          'Sender|Receiver',
          '0>1 Bytes 1 to 1000|1>0 Everything up to 1000|0>1x Bytes 1001 to 2000|0>1 Bytes 2001 to 3000|1>0 Still only up to 1000',
        ),
      ),
      page(
        'Don’t wait for each receipt',
        `You could send a piece, wait for the receipt, and send the next one. That's safe, and on long lines, it's painfully slow. So a sender may have several pieces on their way at once.`,
        dial(
          'Pieces on their way',
          '1|4|10|50',
          (n) =>
            `With {} on their way, a line with 100 ms there and back carries ${((n * 1500 * 8) / 0.1 / 1e6).toFixed(n < 10 ? 2 : 1)} Mbit/s. ${n < 2 ? 'Most of the time, it’s empty.' : n < 50 ? 'Better, but there’s still a lot of air between them.' : 'Now something is moving at every moment.'}`,
          (n) => columns(`On their way:${n}|What a 100 Mbit/s line holds:833`),
        ),
      ),
    ],
    [
      page(
        'What if one is missing in the middle?',
        `Ten pieces are on their way, and the third one gets lost. Pieces four to ten arrive perfectly. What should happen to them? The simplest receivers throw them away, because they're out of order. Then the sender has to go back and send everything from the third one again.

That sounds wasteful, and it is. But the receiver needs no memory for loose pieces, and in 1981, memory was expensive.`,
        strip('1|2|3|4|5|6|7|8|9|10', [2], 'ok|ok|lost|again|again|again|again|again|again|again'),
      ),
      page(
        'Say exactly what’s missing',
        `Today, the receiver keeps the loose pieces and says so. “Everything up to 2, and I also have 4 to 10.” This is called [[SACK]], and practically every device can do it.`,
        flip(
          'Go back=After the third piece, everything is sent again. One loss costs eight packets.',
          'Only the gap=The sender knows precisely what’s missing. One loss costs one packet.',
          columns('Lost:1|Sent again:8'),
          columns('Lost:1|Sent again:1'),
        ),
      ),
    ],
    [
      page(
        'Three knocks instead of a clock',
        `How does the sender notice quickly that something's missing? Each later piece triggers a receipt that says the same thing: “still only up to 2”. After the third repetition, the sender doesn't wait any longer and sends piece 3 again. That's faster than any timer.

But it only works if something comes *after* the lost piece. If the very last packet gets lost, nobody knocks. That's why the end of a transfer is the most sensitive part of it, and why a website sometimes hangs right before it's finished.`,
        cheat(
          'When something’s missing',
          'Numbers: Each byte has one|Receipt: “Everything up to here”|SACK: “And these pieces, too”|Three repeats: Send the missing one at once|Last packet lost: Only a timer helps',
        ),
      ),
    ],
  ),
  1362: lesson(
    [
      page(
        'When do you ask again?',
        `You've written a message and get no answer. When do you write again? After a minute, you'd be a nuisance. After a week, it's too late. It depends on who it is. For a friend who always answers at once, an hour is long. For an office, it isn't.

TCP faces this question with each packet, and the answers range from under a millisecond in a data center to half a second by satellite. A fixed number can't be right.`,
        lengths(
          'Same building:0.5|Same country:20|Overseas:150|By satellite:600',
          ' ms',
          'How long an answer normally takes',
        ),
      ),
      page(
        'Both mistakes hurt',
        `Whoever sets the limit has to choose between two kinds of mistakes. One of them hurts everybody, and the other one hurts only you.`,
        flip(
          'Too short=The answer was on its way. You send the packet again anyway, for nothing. If everybody does this in a jam, the jam gets worse and worse.',
          'Too long=The packet is really gone. You sit there, the line is idle, and somebody stares at a spinning circle.',
        ),
      ),
    ],
    [
      page(
        'The month the Internet nearly stopped',
        `In October 1986, the connection between two buildings in Berkeley dropped from 32,000 bits per second to 40. They're only 400 yards apart. Nothing was broken. Too many senders had lost patience and sent everything again. This filled the queues, so answers took longer, and so even more of them lost patience.

Van Jacobson looked into it, and together with others, found the cures that every device uses today. One of them is a better sense of time.`,
        columns('Before:32000|After:40', ' bit/s', 'Between two buildings, 400 yards apart'),
      ),
      page(
        'Average plus wobble',
        `The new idea was not only to measure how long answers take, but also how much that *varies*. A calm line gets a tight limit, and a shaky one gets more slack.`,
        choose(
          'calm: 100 ms, give or take 2|shaky: 100 ms, give or take 40|broken off: no answers at all',
          [
            'The line is {}. The average is 100, and four times the wobble makes 8. The sender allows a bit over 100 ms, and a loss is noticed quickly.',
            'The line is {}. The same average, but now it needs 260 ms. Everything else would raise false alarms.',
            'The line is {}. There’s nothing to measure, so the sender doubles its limit after each try: 1 second, 2, 4, 8.',
          ],
        ),
      ),
    ],
    [
      page(
        'An answer to which question?',
        `One trap is left, and it's a lovely one. You send a packet, get nervous and send it again. Then a receipt comes. Is it for the first one or for the second? If you guess wrong, you measure nonsense, and your sense of time is ruined.

Phil Karn's rule from 1987 is refreshingly simple. If you've sent something twice, don't measure at all. A doubtful number is worse than none.`,
        cheat(
          'Patience, calculated',
          'Average: How long answers usually take|Wobble: How much that varies|Limit: Average plus four times the wobble|Silence: Double the limit each time|Sent twice: Don’t measure it',
        ),
      ),
    ],
  ),
  1363: lesson(
    [
      page(
        'The post office isn’t the problem',
        `Imagine that somebody sends you a book, page by page, a hundred pages a minute. The mail delivers all of them on time. But you read slowly, and your desk is small. At some point, pages fall off.

For a computer, the desk is a buffer. The network fills it, and a program empties it. If the program is busy, for example because it's writing to a slow disk, the desk fills up. Whose job is it to prevent that?`,
        buffer('Desk:PPPPPPPPPP--:the program has just looked away'),
      ),
      page(
        'Each receipt says how much room is left',
        `TCP's answer is polite and clever. The receiver writes in every receipt how much room it has at the moment, the [[receive window]]. The sender may never have more on its way than that.`,
        walk(
          'Lots of room=“I have room for 64 KB.” The sender gets going.|Getting full=The program is busy. “32 KB,” says the next receipt, then “8 KB”.|Zero=“0 KB.” The sender stops at once. Nothing gets lost, there’s just a pause.|Go on=The program has read something. “I have room for 32 KB again.” Off it goes.',
          (i) =>
            buffer(
              'Desk:' +
                [
                  'P-----------:lots of room',
                  'PPPPPPPPPP--:getting full',
                  'PPPPPPPPPPPP:stop',
                  'PPPPPP------:go on',
                ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What if the good news gets lost?',
        `Here's a small puzzle that the inventors had to solve. The receiver said “zero”, and the sender waits. Then there's room again, and the receiver says so. But exactly this packet gets lost. Now the sender waits for permission, and the receiver waits for data. Both are polite, and nothing will ever happen again.

So a stopped sender doesn't rely on the good news. It sends a tiny probe now and then: “Still full?” The answer always contains the current number.`,
        talk(
          'Receiver: 0. Please stop.|Sender: OK.|Receiver: There’s room again!  (gets lost)|Sender: … Still full?|Receiver: No, 32 KB. I told you!',
        ),
      ),
      page(
        'Who’s slowing things down?',
        `For you, this is a wonderful tool for finding faults. If a transfer is slow, a look at the window tells you whose fault it is.`,
        parts(
          'row',
          'Sender’s program=It has nothing to send. The line is quiet, and the window is wide open.|Network=Losses and long queues. The sender holds back, and the window is wide open.|Receiver’s program=The window shrinks to zero. No network in the world can fix that.',
        ),
      ),
    ],
    [
      page(
        'Two brakes, and they’re not the same',
        `TCP has two reasons to go slower, and people often mix them up. One protects the *receiver* and is what this lesson is about. The receiver says exactly how much it can take. The other one protects the *network* in between. There, nobody says anything, and the sender has to find out by trying.

At any moment, the smaller of the two numbers counts. The next lesson is about the second one, and it's the more exciting of the two.`,
        compare(
          'Flow control=Protects the receiver. The number is in every receipt.',
          'Congestion control=Protects the road in between. The number is a guess that keeps being corrected.',
        ),
      ),
    ],
  ),
  1364: lesson(
    [
      page(
        'Finding the limit in the dark',
        `Nobody tells a sender how much fits through the network. It isn't written anywhere, and it changes every moment, because strangers come and go. All a sender ever notices is whether its packets arrive.

So it feels its way. If all goes well, it sends a little more. If something gets lost, it goes back a good deal. Then it starts again. If you draw this, you get the teeth of a saw, and most of the Internet has been running on this saw since 1988.`,
        lines(
          'Speed:10 20 30 40 50 60 70 80 90 100 50 60 70 80 90 100 50 60 70',
          'Time',
          'On their way',
        ),
      ),
      page(
        'Slowly up, quickly down',
        `Why add a little, but cut in half? Couldn't it be the other way around? It could, and people have tried. Here's what became of three such rules.`,
        choose('add a little, cut in half|add a little, take off a little|double, cut in half', [
          'Rule: {}. Two connections get closer to each other with every tooth. It’s fair, and it’s calm.',
          'Rule: {}. The one who was ahead stays ahead forever, since both always change by the same amount.',
          'Rule: {}. Everything is quick, but whoever starts big stays big. Newcomers never get a chance.',
        ]),
      ),
    ],
    [
      page(
        'Why it ends up fair',
        `It's worth following this once with numbers. Ana sends 80, and Ben sends 20. The line is full, so both cut in half: 40 and 10. The gap has shrunk from 60 to 30. Now both add the same amount until it's full again: 65 and 35. Next loss: 32 and 18.

Each cut halves the gap, and adding doesn't widen it. After a few teeth, both have about the same. No one is in charge, nobody knows about the other one, and still it's fair. That's one of the most beautiful ideas in this whole field.`,
        lines('Ana:80 40 65 32 57 28 54|Ben:20 10 35 18 43 21 46', 'Full, cut, full, cut …', 'Packets'),
      ),
      page(
        'The start is an exception',
        `At the very beginning, the sender knows nothing. Adding one packet at a time would take forever. So it starts with about ten packets and doubles each round. This is called [[slow start]], although it's the fastest phase of all.`,
        dial(
          'Round',
          '0|1|2|3|5',
          (n) =>
            `After {} ${n === 1 ? 'round' : 'rounds'}, it’s ${10 * 2 ** n} packets at once. ${10 * (2 ** (n + 1) - 1) > 80 ? 'By now, a page of 100 KB is through.' : 'A page of 100 KB isn’t complete yet.'}`,
          () => columns('0:10|1:20|2:40|3:80|4:160|5:320', '', 'Packets in each round'),
        ),
      ),
    ],
    [
      page(
        'Fair per connection, not per person',
        `The saw shares evenly between *connections*. If you open one, and somebody else opens nine, they get nine tenths. Download programs have known this trick for thirty years, and browsers use a bit of it as well.

And the saw only works if everybody takes part. A program that ignores losses gets more for itself, at everyone else's expense. The network can't forbid it. That it works anyway comes down to a few operating systems with good manners.`,
        cheat(
          'The saw',
          'All is well: One packet more per round|Loss: Cut in half|Start: Double each round|Fair: Between connections, not people|Slow on long lines: A round takes longer there',
        ),
      ),
    ],
  ),
  1365: lesson(
    [
      page(
        'The saw is too slow for long lines',
        `Take a fast line around half the world: 1 gigabit per second, 200 milliseconds there and back. About 17,000 packets are on their way at once. Now one of them is lost, by pure accident. The saw cuts to 8,500 and adds one packet per round. How long until it's back at full speed?

8,500 rounds of 200 milliseconds each. That's 28 minutes. One lost packet, and half an hour of a slow line.`,
        formula('8500:rounds|×|0.2 s:per round|=|28 min:until it’s fast again'),
      ),
      page(
        'Three characters at the wheel',
        `The part of TCP that decides how fast to go can be swapped like a driver. Many have been written over the years. These three are the ones to know.`,
        choose(
          'Reno|CUBIC|BBR',
          [
            '{}, the classic from 1990, adds one packet per round and halves after a loss. Fine on short lines.',
            '{} remembers where it went wrong. It rushes back to that point, creeps past it, then gets bolder. The default on Linux, Windows and Apple devices.',
            '{} came from Google in 2016. It measures the speed and the shortest travel time, and sends just what fits. A lost packet doesn’t bother it.',
          ],
          (i) =>
            lines(
              [
                'Reno:100 50 55 60 65 70 75 80 85 90 95 100 50',
                'CUBIC:100 70 84 92 97 99 100 100 101 104 110 77 90',
                'BBR:100 100 125 75 100 100 100 100 100 125 75 100 100',
              ][i],
              'Time',
              'Speed',
            ),
        ),
      ),
    ],
    [
      page(
        'Is a loss always a jam?',
        `The first two drivers share a belief: if a packet is lost, the line is full. In 1988, that was nearly always true. Today, it often isn't. A Wi-Fi signal gets weak for a moment, a plug is a bit dirty, and a packet is gone while the road is wide open.

It works the other way around, too. With today's large buffers, a line can be hopelessly jammed for seconds before the first packet drops. So loss is a sign that comes for the wrong reasons and at the wrong time.`,
        table(
          'What happens,Loss?,Jam?/Buffer runs over,yes,yes/Weak Wi-Fi,yes,no/Huge buffer fills up,no,yes',
        ),
      ),
      page(
        'What you notice of it',
        `The same file goes over the same long line three times, with one lost packet in ten thousand. Only the driver changes.`,
        race(
          'Reno:63|CUBIC:32|BBR:10',
          's',
          'The time for a file that needs 10 seconds on a perfect line. 100 Mbit/s, 100 ms there and back.',
        ),
      ),
    ],
    [
      page(
        'Is there a best one?',
        `BBR sounds like the winner, and on long, slightly bad lines, it is. But the first version pushed the other drivers aside when they shared a line. A driver that's great alone and rude in company isn't finished. Several revisions have worked on that.

That's the special thing about this field. You can't just build the fastest. You have to build the fastest that still leaves room for the others, because everybody shares one road.`,
        cheat(
          'Choosing a driver',
          'Inside one building: It hardly matters|Long line, a few losses: BBR|Mixed company: CUBIC, everybody knows how it behaves|On Linux: One setting, for the sending side only|Remember: The sender decides, not the receiver',
        ),
      ),
    ],
  ),
  1366: lesson(
    [
      page(
        '41 bytes for one letter',
        `You're logged in to a faraway computer and press a key. One letter, one byte. Around it, there are 20 bytes for TCP and 20 for IP. So the network carries 41 bytes to move one, and then the same again for the receipt.

At Ford Aerospace, John Nagle saw in 1984 how this clogged slow lines. The answer became RFC 896: as long as a small packet is still on its way, collect the next letters and send them together.`,
        header('IP:20|TCP:20|Your letter:1!'),
      ),
      page(
        'It adjusts itself',
        `The charm of this rule is that it needs no setting. On a fast line, the receipt is back before you press the next key, so nothing is held back. On a slow one, more letters collect.`,
        dial(
          'There and back',
          '20|200|600|2000',
          (n) => {
            const per = Math.max(1, Math.ceil(n / 150))
            return `With {} ms there and back and fast typing, ${per === 1 ? 'each letter goes out alone, at once' : `about ${per} letters share a packet`}.`
          },
          (n) =>
            columns(
              `Letters per packet:${Math.max(1, Math.ceil(n / 150))}|Wrapping per letter:${Math.round(40 / Math.max(1, Math.ceil(n / 150)))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Two good ideas make a bad one',
        `At about the same time, somebody else had another good idea. A receipt on its own is a waste as well. If the receiver waits a moment, it often has something to say anyway, and the receipt can ride along. On Linux, it waits at least 40 milliseconds.

Now put both together. A program sends the head of a request, then the body. Nagle holds back the body until the head is confirmed. The other side holds back the receipt until it has something to say. Both wait for each other.`,
        talk(
          'Sender: I’ll send the rest as soon as you’ve confirmed the first part.|Receiver: I’ll confirm it as soon as I have something to say.|Both: …|Receiver: 40 ms are over. Fine, here’s your receipt.',
        ),
      ),
      page(
        'A number that gives it away',
        `So if every small request takes a mysterious 40 milliseconds, you know where to look. There are three ways out.`,
        parts(
          'stack',
          'Write once=Put head and body together in memory, then send them in one go. Costs nothing and always works.|Switch off collecting=The option TCP_NODELAY. Right for games and remote desktops, and for programs that know what they’re doing.|Switch off waiting=Confirm at once. You’d have to change it on the other side, and it’s often not yours.',
        ),
      ),
    ],
    [
      page(
        'When you want which',
        `Many libraries for the web switch off Nagle by themselves today, since they put their packets together carefully. If you write directly to a socket, it's still on. So think about how you write, before you think about options.

And there's something here that goes beyond networks. Each of the two rules was tested and good. Nobody had tested them *together*. Many of the strangest faults you'll meet have this shape.`,
        cheat(
          'Small packets',
          'Nagle: Collect while something small is on its way|Late receipt: Wait up to 40 ms and more|Sign: Small requests that take 40 ms too long|First cure: Write once instead of twice|Games: Switch off collecting',
        ),
      ),
    ],
  ),
  1367: lesson(
    [
      page(
        'What is a connection, really?',
        `There's no cable that gets reserved, and no light that goes on. A TCP connection is nothing but a memory in two places. Your laptop remembers: “I'm talking to that server, and I'm at byte 5,000.” The server remembers the same about you. The routers in between have no idea.

That explains a lot. Two memories can disagree. One side can believe in a connection that the other one has long forgotten.`,
        table(
          'Remembers,Laptop,Server/Talking to,203.0.113.80,198.51.100.7/Sent up to,5000,91200/Received up to,91200,5000/State,ESTABLISHED,ESTABLISHED',
        ),
      ),
      page(
        'Saying goodbye takes four messages',
        `A connection has two directions, and each one is closed on its own. That's why it's possible to say “I'm done, but I'm still listening.”`,
        walk(
          'I’m done=The laptop says FIN. It won’t send anything anymore.|Heard=The server confirms. It may still finish its sentence.|Me, too=The server says FIN as well.|Thanks=The laptop confirms. Then it waits another minute.',
          (i) =>
            lanes(
              'Laptop|Server',
              ['0>1 FIN', '1>0 ACK', '1>0 FIN', '0>1 ACK'].slice(0, i + 1).join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'Why wait after the last word?',
        `The last receipt could get lost. Then the server asks again, and somebody should be there to answer. So the side that hung up first keeps its memory a while longer, on Linux for 60 seconds. This state is called TIME-WAIT, and you'll see hundreds of them on any busy server.

They aren't a fault. They cost next to nothing. If they do bother you, because thousands of short connections use up all the port numbers, don't fight the waiting. Use your connections again instead of opening new ones.`,
        term(
          'ana@server',
          '$ ss -tan | tail -n +2 | cut -d" " -f1 | sort | uniq -c\n   84 ESTAB\n  312 TIME-WAIT\n 1906 CLOSE-WAIT',
          [2, 3],
        ),
      ),
      page(
        'What the states tell you',
        `Whoever can read this list has found many a fault in a minute. Most states only last for milliseconds. If one of them piles up, it means something.`,
        parts(
          'grid',
          'ESTABLISHED=All is well. Or nobody has noticed yet that it isn’t.|TIME-WAIT=We hung up first and are waiting for a minute. Normal.|CLOSE-WAIT=The others hung up, and our program hasn’t. If these pile up, the program has a bug.|SYN-SENT=We’re calling, and nobody answers. Often a firewall.',
        ),
      ),
    ],
    [
      page(
        'Silence has no sender',
        `Your laptop runs out of battery in the middle of a chat. It can't say goodbye anymore. For the server, nothing happens at all. No error, no message. From its point of view, you're just a quiet guest, and it will wait for you, for hours or for days.

Only somebody who asks finds out. So good programs send a small “still there?” every so often. TCP can do it too, but by default, it only begins after two hours. For most purposes, that's about two hours too late.`,
        cheat(
          'Connections',
          'Is: A memory on both sides|Opening: Three messages|Closing: Four, two for each direction|TIME-WAIT: Normal, reuse connections|CLOSE-WAIT piles up: Our program forgets to hang up|Silence: Ask, or you’ll never know',
        ),
      ),
    ],
  ),
  1368: lesson(
    [
      page(
        'Ten gigabits, and nobody gets them',
        `A film studio in Los Angeles sends its daily footage to Sydney. That's 5 terabytes each evening. The studio has just ordered a line with 10 gigabits per second, and by its math, the transfer should take a little over an hour.

The first evening, it runs at 3.5 *megabits*. At this speed, it would be done in four months. The provider tests the line, and it's perfect. So where are the ten gigabits?`,
        lengths(
          'What they pay for:10000|What they get:3.5',
          ' Mbit/s',
          'The second bar is there. It’s just very short.',
        ),
      ),
      page(
        'Four things can hold it back',
        `A transfer is never faster than its slowest part. And as you know by now, the line is only one of them.`,
        parts(
          'row',
          'Disks=They have to read and write as quickly as the line sends.|Window=How much may be on its way before a receipt is needed?|Driver=What does the sender do if a packet gets lost by accident?|Line=What everybody talks about, and rarely the reason.',
        ),
      ),
    ],
    [
      page(
        'How much fits into the pipe?',
        `Think of the line as a pipe. It's 10 gigabits thick and 150 milliseconds long, there and back. So 190 megabytes fit into it at once. To keep it full, the sender has to have that much on its way without a receipt.

An old program allows 64 kilobytes. The pipe is empty except for a tiny plug that travels to Sydney and back, again and again. This number, speed times travel time, is called the [[bandwidth-delay product]], and you'll use it more often than any other formula in this course.`,
        formula('10 Gbit/s:thickness|×|0.15 s:there and back|=|190 MB:has to be on its way'),
      ),
      page(
        'Solve one, meet the next',
        `If you remove one bottleneck, the transfer doesn't get as fast as you'd like. It gets as fast as the next bottleneck. That's no reason to despair, it's just how it works.`,
        walk(
          'Window 64 KB=3.5 megabits per second. The sender mostly waits.|Window 256 MB=30 megabits. Now each stray loss cuts it down, since the driver panics.|A calmer driver=4 gigabits. Now the disks are at their limit.|Faster disks=10 gigabits. Now it’s the line, at last. You’ve got what you’re paying for.',
          () => columns('Start:3.5|Window:30|Driver:4000|Disks:10000', ''),
        ),
      ),
    ],
    [
      page(
        'Measure where it’s stuck',
        `The nice thing about this case is that nobody had made a mistake. The line was good, the disks were normal, and the program had worked for years between two rooms. At a distance of 12,000 kilometers, each of these harmless numbers turned into a wall.

So don't start with the solution. Calculate what each part allows, and begin with the smallest number. It takes five minutes on a napkin and saves you from ordering a second line that would be just as empty.`,
        cheat(
          'A transfer is slow',
          'Window: Divide it by the time there and back|Pipe: Speed times travel time has to fit|Losses: Even 1 in 100,000 hurts on long lines|Disks: Test them without a network|Quick help: Several connections at once',
        ),
      ),
    ],
  ),
}
