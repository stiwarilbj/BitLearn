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
  note,
  compare,
  lengths,
  tiles,
  story,
  labels,
  lines,
  pulse,
  strip,
  formula,
  hills,
  cloud,
  waves,
  venn,
  table,
  waffle,
  header,
  topo,
  columns,
  runs,
} from '../../read/model.ts'
import { media } from '../../sims/wire.ts'

export default {
  1321: lesson(
    [
      page(
        'A wire has no letters',
        `You press send, and “Hi” leaves your laptop through a cable. But there are no letters in a cable, and no ones and zeros either. There's only electricity, a little more of it or a little less.

So both ends need an agreement. High voltage means 1, low means 0, and each of them is held for a tiny moment. In older office networks, that moment lasts eight billionths of a second. The word “Hi” is sixteen of them in a row.`,
        pulse('0 1 0 0 1 0 0 0', 0, 0.1),
      ),
      page(
        'Nothing arrives clean',
        `On its way, the signal gets weaker and picks up [[noise]]: a motor next door, the cable beside it, even the warmth of the metal. What comes out at the end is a wobbly copy.

The receiver doesn't try to repair the wobble. It draws a line in the middle and asks only one question. Above or below?`,
        choose(
          'a quiet|a normal|a terrible',
          [
            'In {} cable, the line hardly moves. Every bit is easy to read.',
            'In {} cable, it shakes. Still, every bit lands on its own side of the line.',
            'In {} cable, some bits cross the line, and the receiver reads them wrongly without noticing.',
          ],
          (i) => pulse('0 1 0 0 1 0 0 0', [0.03, 0.16, 0.62][i], 0.25),
        ),
      ),
    ],
    [
      page(
        'This is why digital won',
        `Copy a cassette, and you copy its hiss as well. Copy the copy, and it hisses twice. A digital signal has a way out of this: whoever receives it decides between 0 and 1 and sends a fresh, sharp one onward.

As long as the noise stays below half the step, *all* of it disappears at every station. A photo can pass through thirty machines and arrive without a scratch.`,
        compare(
          'Analog: Pass it on=Each station adds its own hiss, and nobody can tell it apart from the music.',
          'Digital: Decide, then pass it on=Each station reads the bits and sends new ones. The hiss stays behind.',
          lines('Hiss:0 2 4 6 8 10', 'Stations', 'Hiss'),
          lines('Hiss:0 0 0 0 0 0', 'Stations', 'Hiss'),
        ),
      ),
      page(
        'Twice the gap, far fewer mistakes',
        `Noise is a bell curve. Small shakes are common, and big ones are rare. That has a surprising effect. If you move high and low twice as far apart, you don't get half the mistakes. You get hundreds of times fewer, because only the rarest shakes can still reach the line.`,
        dial(
          'Distance between high and low',
          '1|2|3|*4|5',
          (n) =>
            `With {} volts and an ordinary noise of 0.6 volts, about ${['1 bit in 5', '1 bit in 21', '1 bit in 160', '1 bit in 2,300', '1 bit in 65,000'][n - 1]} is read wrongly.`,
          (n) => hills(`Zero:${5 - n * 0.8}:1|One:${5 + n * 0.8}:1`, 'low|high', 5),
        ),
      ),
    ],
    [
      page(
        'What to keep',
        `Every network card, every phone and every satellite does the same thing at the bottom: it turns bits into something that can travel, and turns it back at the other end. Engineers call this the [[physical layer]].

The higher you climb in this course, the less you'll think about it. But if a cable is damaged or a plug is loose, everything above goes strange. That's why people who repair networks look at the plug first.`,
        cheat(
          'Bits on a wire',
          'Agreement: High is 1, low is 0, and each lasts equally long|Noise: Always there. It only counts if it crosses the line|More gap: Fewer mistakes, by a lot, but more power|First check: Is the plug in, and does the light blink?',
        ),
      ),
    ],
  ),
  1322: lesson(
    [
      page(
        'Eight zeros look like nothing',
        `A message begins with eight zeros. On the wire, that's a long low line where nothing happens. How does the receiver know that it was eight, and not seven or nine?

It has a clock of its own and counts along. As long as both clocks run at the same speed, that's fine. But no two clocks do.`,
        pulse('1 0 0 0 0 0 0 0 0 1', 0.05, 0.1),
      ),
      page(
        'A hair is enough',
        `Cheap quartz clocks differ by a few thousandths of a percent. That sounds like nothing. The mistake adds up, though, and as soon as it reaches half a bit, the receiver looks at the wrong one.`,
        dial(
          'Bits without a change',
          '10|100|*1000|5000|10000',
          (n) => {
            const off = n * 0.0001
            return `After {} bits, a clock that's off by 0.01% is ${off < 0.01 ? 'a thousandth' : off < 0.05 ? 'a hundredth' : off < 0.3 ? 'a tenth' : off < 0.9 ? 'half' : 'a whole'} ${off < 0.3 ? 'of a bit' : off < 0.9 ? 'a bit' : 'bit'} behind. ${off < 0.3 ? 'That’s harmless.' : off < 0.9 ? 'Now it’s looking at the border.' : 'It has skipped one.'}`
          },
          (n) => columns(`Behind:${Math.max(1, Math.round(n * 0.01))}|Too late:50`, '% of a bit'),
        ),
      ),
    ],
    [
      page(
        'Every edge is a chance',
        `Whenever the signal jumps, the receiver knows exactly where a bit begins. It sets its clock at that moment and starts counting afresh. So it doesn't need a perfect clock. It needs jumps, and often enough.

The trouble is that real data can contain long quiet stretches, such as an empty picture or a file full of zeros. The sender therefore has to make sure that something happens, whatever the message is.`,
        story(
          'Jump=The line goes from low to high.|Set=The receiver sets its clock to the start of this bit.|Count=For the next few bits, it trusts itself.|Drift=Slowly, it falls behind.|Jump=The next edge wipes out the mistake.',
        ),
      ),
      page(
        'Two ways to force a jump',
        `The sender can't change what people write. It can change how the bits are put on the wire, though, and each generation of networks had its own trick for that. They differ mostly in what they cost.`,
        flip(
          'A step in every bit=Low to high means 1, high to low means 0. There’s always a jump, and the line has to change twice as often. The first office networks did it this way.',
          'A longer code=Four bits are sent as five, and only combinations with enough jumps are used. That costs a quarter more. Today’s fast links send 66 bits for 64, which is 3%.',
          waves('Bits:0000111100110000|On the wire:1010010110011010'),
          strip('1|1|1|1|0|1|0|1|0|1', [0, 1, 2, 3, 4], '0000||||||0011'),
        ),
      ),
    ],
    [
      page(
        'The same idea everywhere',
        `A sender that hides its clock inside the data is called self-clocking. Once you know it, you'll find it in many places: in USB cables, in the light of a fiber, and in the two bars at the edge of every barcode, which tell the scanner how wide a line is.

It also explains a wait that you may have noticed. When you plug in a network cable, the light takes a moment to come on. In that time, both sides listen to each other's jumps and settle on a speed.`,
        cheat(
          'Clocks and edges',
          'Two clocks: Never run at exactly the same speed|An edge: Sets the receiver’s clock back to right|Long silence: The dangerous case, so codes forbid it|The price: 100% extra long ago, about 3% today',
        ),
      ),
    ],
  ),
  1323: lesson(
    [
      page(
        'Why stop at two levels?',
        `High and low give you one bit per signal. With four different heights, each signal could mean 00, 01, 10 or 11, and the same wire would carry twice as much. Nobody has to dig a new trench.

Of course, the steps get smaller when you fit more of them into the same height. The noise doesn't shrink with them.`,
        pulse('0 3 1 2 0 2 3 1', 0.04, 0.2),
      ),
      page(
        'From a ladder to a map',
        `Radio waves have two properties that can be set separately: how strong they are, and when they start. Together, they work like the two directions on a map. Every signal is a point, and both sides agree on which points are allowed.

This picture is called a [[constellation]]. With 16 places, each point stands for four bits.`,
        parts(
          'grid',
          '4 places=Two bits per signal. The dots are far apart, so it works at the edge of the garden.|16 places=Four bits. A room or two away, this is fine.|64 places=Six bits. For the next room.|256 places=Eight bits. The router should be in sight.|4,096 places=Twelve bits, new with Wi-Fi 7. You’ll only get it right next to the router.',
        ),
      ),
    ],
    [
      page(
        'Why the bars go down when you walk away',
        `With distance, the signal gets weaker while the noise stays the same. In the picture, the dots blur into clouds. As soon as the clouds touch, the receiver mixes up neighbors.

Your phone notices and agrees with the router on a coarser map. The connection becomes slower, but it holds. That's what happens when the speed drops from 400 to 80 as you go out to the balcony. Nothing is broken. The map got simpler.`,
        compare(
          'Close: Next to the router=Small clouds. Even a dense map can be read.',
          'Far: Out on the balcony=Large clouds. Only a coarse map still works.',
          cloud(
            [1.5, 3.8, 6.1, 8.4]
              .flatMap((x, i) =>
                [1.5, 3.8, 6.1, 8.4].flatMap((y, j) => [
                  `${x} ${y} ${(i + j) % 2}`,
                  `${x + 0.3} ${y + 0.2} ${(i + j) % 2}`,
                  `${x - 0.2} ${y + 0.3} ${(i + j) % 2}`,
                ]),
              )
              .join('|'),
          ),
          cloud(
            [2.5, 7.5]
              .flatMap((x, i) =>
                [2.5, 7.5].flatMap((y, j) =>
                  [
                    [0, 0],
                    [1.2, 0.4],
                    [-0.9, 1],
                    [0.5, -1.2],
                    [-1.1, -0.7],
                    [0.9, 1.3],
                  ].map(([a, b]) => `${x + a} ${y + b} ${(i + j) % 2}`),
                ),
              )
              .join('|'),
          ),
        ),
      ),
      page(
        'There’s a ceiling',
        `In 1948, Claude Shannon showed that every line has a limit. It depends on only two things: how wide the range of frequencies is, and how much louder the signal is than the noise. No trick gets past it.

Look at how unevenly the two count. Twice the width carries twice as much. Twice the loudness adds only a single bit per signal.`,
        dial(
          'Louder than the noise',
          '3|15|63|*255|1023',
          (n) => {
            const bits = Math.log2(n + 1)
            return `A signal {} times as strong as the noise can carry at most ${bits} bits at a time. In a channel of 20 megahertz, that's ${20 * bits} megabits per second.`
          },
          (n) =>
            columns(`Strength:${Math.round((100 * n) / 1023) || 1}|Speed:${Math.log2(n + 1) * 10}`, '%'),
        ),
      ),
    ],
    [
      page(
        'Which knob would you turn?',
        `If a link is too slow, there are three ways to improve it, and the formula tells you what to expect of each. That's why new Wi-Fi standards keep looking for wider channels. It's also why moving the router into the hall often beats buying a stronger one.`,
        cheat(
          'Three ways to a faster link',
          'Wider channel: Twice the width, twice the speed. The space is limited|Stronger signal: Helps a little. Moving closer is the same thing|Less noise: Another channel, a better cable, a cooler amplifier|Several paths: More antennas, each with its own stream',
        ),
      ),
    ],
  ),
  1324: lesson(
    [
      page(
        'One long row of bits',
        `Turn on a receiver in the middle of a conversation, and you'll hear something like 1011001110. Is that the end of a photo or the beginning of an email? The bits themselves don't say.

So the row is cut into pieces called [[frames|frame]], and every piece begins with a sign that means “now”. The receiver ignores everything until it sees that sign.`,
        strip(
          '01111110|a photo, part 1|01111110|a photo, part 2|01111110',
          [0, 2, 4],
          'mark||mark||mark',
        ),
      ),
      page(
        'What if the mark is in the message?',
        `Any sign you choose is made of bits, and any row of bits can also turn up in somebody's data. Sooner or later it will. Then the receiver believes that the message is over and starts a new one in the middle of a photo.

There are three ways out. Each of them is used every day.`,
        parts(
          'stack',
          'Hide it=Change the message slightly so that the mark can’t appear, and undo it on the other side.|Count=Write the length in front. Then nobody has to look for an end.|Break the rules=Use a signal that’s forbidden for data, such as two highs in a row on a line that must alternate.',
        ),
      ),
    ],
    [
      page(
        'A zero that says “not yet”',
        `The first way is the prettiest. The mark is 01111110, with six ones in a row. The sender watches its own data, and whenever it has sent five ones, it slips in a zero, no matter what comes next.

Now six ones can't happen by accident. The receiver does the reverse: after five ones, it throws away the zero. This is called [[bit stuffing]]. The car you last sat in does the same on its internal network, thousands of times a second.`,
        runs('Message:0 1 1 1 1 1 1 0 -|On the wire:0 1 1 1 1 1 *0* 1 0'.replaceAll('*', ''), [6], true),
      ),
      page(
        'You know this from quotation marks',
        `The same problem turns up wherever text contains text. In a program, a quotation mark ends the string. If you want one *inside*, you put a backslash before it. And if you want a backslash, you write two.`,
        walk(
          'You want to print=She said "hi" to me.|You write=`"She said \\"hi\\" to me."` The backslash says that this quote isn’t the end.|The computer reads=It meets a backslash, takes the next character as it is, and goes on.|It prints=The backslashes are gone. Only the reader’s side ever saw them.',
        ),
      ),
    ],
    [
      page(
        'Forgetting it opens doors',
        `If a program glues a message together without hiding the marks inside, a stranger can put a mark there on purpose. The receiver then reads one message as two, and the second one was written by the stranger.

Many famous break-ins work like this, from forged database queries to forged web requests. So whenever you invent a format, ask early: what if somebody's data contains my separator?`,
        note(
          'Before you invent a format',
          'Where does it start?:a mark or a fixed place|Where does it end?:a mark or a length|What if the mark is inside?:hide it, or count|What if the end never comes?:stop after a limit',
        ),
      ),
    ],
  ),
  1325: lesson(
    [
      page(
        'Damage happens quietly',
        `A bit that flips on the way doesn't ring a bell. “PAY 9” becomes “PAY 8”, and both look perfectly fine. The receiver has no idea what was meant.

Unless the sender adds something that depends on the message. The receiver works out the same thing from what arrived and compares. If the two differ, the message broke. This little extra is called a [[checksum]].`,
        header('Message:1500|Checksum:4!'),
      ),
      page(
        'Three kinds of careful',
        `The simplest check counts the ones and says whether there are an even or an odd number of them. The next one adds up all the bytes. The strongest one treats the message as a huge number, divides it, and sends the remainder.`,
        choose(
          'a single bit|two bits|two swapped letters',
          [
            'If {} flips, all three notice. Even the simplest check sees that an even number became odd.',
            'If {} flip, the count is even again. The simplest check is fooled, and the sum usually isn’t.',
            'With {}, the sum is fooled as well, since adding doesn’t care about order. Only the remainder changes.',
          ],
          (i) =>
            table(
              [
                'Check,Notices?/Even or odd,yes/Sum,yes/Remainder,yes',
                'Check,Notices?/Even or odd,no/Sum,nearly always/Remainder,yes',
                'Check,Notices?/Even or odd,no/Sum,no/Remainder,yes',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why a remainder is so good',
        `Divide 1,234 by 97, and 70 is left. Change any digit, and you get a different remainder. Swap two digits, and it's different again. A remainder depends on *all* digits and on their order.

Networks do this with bits instead of digits and call it a [[CRC]]. Every frame on your home network carries one with 32 bits. A network card can work it out while the bits fly by, so it costs no time at all.`,
        formula('1,234:message|÷|97:agreed number|→|70:remainder, sent along'),
      ),
      page(
        'What happens to a broken frame?',
        `You might expect the receiver to complain. On an ordinary network cable, it does something simpler: it throws the frame away and stays silent.

Somebody further up will notice that a piece is missing and ask again. In the meantime, the card counts how often this happens. That counter is one of the most useful numbers there are. If it climbs, the cable is bad, however healthy everything else looks.`,
        walk(
          'Arrive=The frame comes in, together with its checksum.|Compare=The card calculates its own and finds a difference.|Drop=The frame is thrown away. Nobody gets a message.|Count=The error counter goes up by one.',
        ),
      ),
    ],
    [
      page(
        'Good against bad luck only',
        `A CRC catches accidents. It doesn't protect you from a person. Anyone who changes the message on purpose can simply calculate a fitting checksum and attach that.

Against people, you need a check that includes a secret, so that nobody else can produce it. That's what the lock in your browser does for every packet. The two look alike and serve very different purposes.`,
        compare(
          'Checksum=Finds damage by noise, heat and loose plugs. Anybody can calculate it.',
          'Signature=Finds damage by people. Only someone with the key can calculate it.',
        ),
      ),
    ],
  ),
  1326: lesson(
    [
      page(
        'Asking again isn’t always possible',
        `If a file breaks on its way across the room, the computer asks for it once more. That takes a thousandth of a second. A probe near Saturn would wait more than two hours for the second try. And a TV tower can't ask a million living rooms what they missed.

In such cases, the message has to carry enough extra information for the receiver to fix it alone. The idea is called [[forward error correction]].`,
        lengths(
          'Across the room:0.001|To a satellite:0.5|To the Moon:2.6|To Mars, on a good day:360',
          's',
          'The time for asking again and getting an answer.',
        ),
      ),
      page(
        'Say it three times',
        `The obvious way is to repeat everything. If you hear “yes, yes, no”, it was probably yes. The majority wins.

That works, but it's expensive. Two thirds of everything you send are repetitions. And there's a better way.`,
        walk(
          'Send=You want to send a 1, so you send 1 1 1.|Break=One of the three flips on the way.|Vote=The receiver sees 1 0 1. Two against one, so it’s a 1.|Limit=If two flip, the vote goes wrong, and nobody notices.',
          (i) => strip(['1|1|1', '1|0|1', '1|0|1', '0|0|1'][i], [[0, 1, 2], [1], [0, 2], [0, 1]][i]),
        ),
      ),
    ],
    [
      page(
        'The weekend that started it',
        `Around 1950, Richard Hamming worked at Bell Labs with a computer that read its programs from paper tape. When it found an error on a weekend, it gave up and went on to the next job. On Monday morning, Hamming's work was still undone, twice in a row.

“If the machine can detect an error, why can't it locate the position of the error and correct it?” That was the question, and the answer needs only three extra bits for four bits of data. Each of the three watches over a different group, and the pattern of complaints points at the culprit.`,
        venn('Group A', 'in both', 'Group B', 'b'),
      ),
      page(
        'Who complains gives it away',
        `Every bit belongs to its own combination of groups. If only group A complains, the bit that's in A alone must be wrong. If A and B do, it's the one they share. With three groups, there are seven combinations plus “nobody complains”, and that's exactly enough for seven bits.`,
        parts(
          'row',
          'Nobody=Everything is fine.|Only A=The helper bit of group A flipped. The message itself is intact.|A and B=The bit that belongs to A and B, but not to C.|All three=The one in the very middle.',
        ),
      ),
    ],
    [
      page(
        'Where you use it without noticing',
        `Scratches on a disc, dirt on a QR code, a phone call from an elevator: in all of them, something is being repaired at this moment. Codes have become much better since 1950, and today's come very close to the limit that Shannon found.

They all share one weakness, and you've seen it. A code is built for a certain number of mistakes. Beyond that, it repairs with great confidence and gets it wrong. That's why a checksum usually stands behind it.`,
        tiles(
          'QR code=Up to 30% may be covered, if it was made that way. Some people hide a logo there.|Wi-Fi=Between a half and a sixth of all bits are spare ones.|Memory in servers=8 extra bits for every 64. One flip is repaired, two are reported.',
        ),
      ),
    ],
  ),
  1327: lesson(
    [
      page(
        'Every meter takes its share',
        `Shine a flashlight into fog, and the beam fades. Signals do the same in copper, glass and air. Each meter takes away a certain *share* of what's left, not a certain amount.

In good glass fiber, after 15 kilometers, half the light is still there. In a network cable, half of a fast signal is gone after 14 meters. That's the whole reason why offices are full of copper and oceans are full of glass.`,
        lines(
          'Glass:100 95 91 87 83 79|Copper:100 1 0 0 0 0',
          'Kilometers, from 0 to 5',
          'Signal left, in %',
        ),
      ),
      page(
        'A unit that turns times into plus',
        `Multiplying shares all day is tedious. Engineers therefore use the [[decibel]]. Losing 3 dB means half is left. Losing 10 dB means a tenth. And if two things happen one after the other, you just add.`,
        dial(
          'Loss',
          '3|6|*10|20|30',
          (n) =>
            `After {} decibels, ${{ 3: 'one half', 6: 'one quarter', 10: 'one tenth', 20: 'one hundredth', 30: 'one thousandth' }[n]} of the signal is left.`,
          (n) =>
            waffle(
              n >= 20
                ? 'Left:1|Lost:99'
                : `Left:${Math.round(100 / 10 ** (n / 10))}|Lost:${100 - Math.round(100 / 10 ** (n / 10))}`,
            ),
        ),
      ),
    ],
    [
      page(
        'It’s bookkeeping',
        `Before anybody lays a cable, they write a [[link budget]]. At the top stands what the sender puts in. Then everything that costs something is subtracted: the kilometers, the plugs, the places where two fibers were joined. What's left has to be more than the receiver needs.

A few decibels should remain. Lasers get weaker with age, plugs get dusty, and one day somebody will repair the fiber and add another joint.`,
        note(
          '40 km of fiber',
          `Laser:0 dBm|Glass:-${40 * media.far.km} dB|Joints:-1 dB|Two plugs:-1 dB|Arrives:-10 dBm|Needed:-24 dBm|To spare:14 dB`,
        ),
      ),
      page(
        'Copper, glass or air?',
        `Each has a job that it does best. Prices and distances overlap, so the decision is rarely about speed alone.`,
        parts(
          'stack',
          'Copper=Up to 100 meters. It’s cheap, and it can power a camera or a phone through the same cable.|Glass=From meters to thousands of kilometers. Lightning and motors don’t bother it. The plugs hate dust.|Air=No digging at all, and people can move. In exchange, you share it with everybody and with the weather.',
        ),
      ),
    ],
    [
      page(
        'The longest link of all',
        `Voyager 1 left Earth in 1977. Since November 2026, it's been so far away that light needs a whole day to get there. Its transmitter is about as strong as the bulb in a fridge, and what reaches us is a fraction of a billionth of a billionth of a watt.

It could still be heard because the budget adds up. A dish of 70 meters collects the signal, the receivers are cooled close to absolute zero, and the probe spoke very slowly: 160 bits per second. If you can't be louder, take your time.`,
        topo('tower Voyager/23 watts:0:0*|net Earth/70 m dish:3:0', 'Voyager-Earth:24 hours, one way*'),
      ),
    ],
  ),
  1328: lesson(
    [
      page(
        'A farm wants to join in',
        `The school in the village has a fast connection. The farm on the other side of the valley has none, and it's two kilometers away. The school would share. How do you get the signal across?

There's a row of trees in the middle, eight meters tall, and it rains a lot. The farm needs 200 megabits per second for its cameras and for the children's lessons, and it can spend about $3,000.`,
        topo(
          'home Farm:0:0|tree Trees/8 m tall:1.5:0|office School:3:0',
          'Farm-Trees:1 km~|Trees-School:1 km~',
        ),
      ),
      page(
        'Four offers on the table',
        `Every one of them works on a sunny afternoon. They fail in different ways, though, and that's what you should compare before you look at the speed.`,
        parts(
          'grid',
          'Fiber=Safe for thirty years and faster than anybody needs. Digging costs about $30 a meter.|5 GHz radio=Carries a few hundred megabits. Rain hardly matters, neighbors on the same channel do.|60 GHz radio=A gigabit, and nobody to disturb it. Oxygen and rain swallow it.|Mobile network=Ready in an hour. The whole village shares it, above all in the evening.',
        ),
      ),
    ],
    [
      page(
        'A beam is fatter than a line',
        `Seeing the other mast isn't enough. A radio wave needs room around the straight line, shaped like a long balloon. If trees reach into it, part of the signal is lost, even though you can wave to each other.

In the middle of two kilometers, at 5 gigahertz, the balloon is about ten meters thick. At 60 gigahertz, it's three. Higher frequencies need less room and suffer more from the weather. You don't get both.`,
        compare(
          '5 GHz=The balloon is thick. The masts have to be higher than the trees.',
          '60 GHz=The balloon is slim, but it rains into it.',
          columns('Trees:8|Mast needed:11', ' m'),
          columns('Trees:8|Mast needed:9', ' m'),
        ),
      ),
      page(
        'Rain eats short waves',
        `Raindrops are a few millimeters wide, and so are the waves at 60 gigahertz. They get along badly. At 5 gigahertz, a wave is as long as a finger and hardly notices.`,
        race(
          'Oxygen, 60 GHz:30|Cloudburst, 60 GHz:50|Cloudburst, 5 GHz:0.5',
          'dB',
          'Lost over two kilometers. Every 10 dB divide the signal by ten.',
        ),
      ),
    ],
    [
      page(
        'How to decide with a clear head',
        `A good answer isn't the fastest one on paper. It's the one that still works on the worst day that matters to you. For lessons, that's a rainy Monday morning. For a milking robot, it may be every night.

So ask for the worst day first, calculate the budget for it, and only then look at the price list. You'll follow this order in every unit from here on.`,
        cheat(
          'Choosing a link',
          'Worst day: What has to work in the storm?|Budget: What arrives, and how much is to spare?|Room: Is the way free, including the balloon?|Money: Installation, but also repairs|Plan B: The mobile network, for the bad hour',
        ),
      ),
    ],
  ),
}
