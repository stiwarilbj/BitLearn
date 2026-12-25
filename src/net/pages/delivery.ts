import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  race,
  versus,
  cheat,
  note,
  strip,
  columns,
  compare,
  lengths,
  tiles,
  story,
  labels,
  lines,
  lanes,
  links,
  table,
  term,
  wire,
  runs,
  branch,
  ruler,
  steps,
  stack,
  formula,
  loop,
  waves,
  balance,
  talk,
  machine,
  atlas,
} from '../../read/model.ts'

export default {
  1289: lesson(
    [
      page(
        'One address, many programs',
        `A packet has reached the right machine. Now what? That machine may run a web shop, a mail service and a database all at once, and only one of them is waiting for this packet.

So every packet carries a second number, the [[port]]. Think of an apartment building. The address brings you to the house, and the port is the doorbell. There are 65,535 of them, and most have nobody behind them.`,
        links(
          'To port 443|To port 25|To port 5432',
          'Web shop|Mail|Database',
          '0>0|1>1|2>2',
          'Packet|Program',
        ),
      ),
      page(
        'Doors everybody knows',
        `Some doors have had the same tenant for decades, so that nobody has to ask. Programs that offer something wait at such a door. Programs that want something take any free one with a high number.`,
        parts(
          'grid',
          '443=Web pages with a lock. If you leave the number out of an address, this is the one.|80=Web pages without a lock. Today, it mostly sends people over to 443.|22=Remote login for people who look after the machine.|25=Mail from one server to another.|53=Questions about names.|50,000 and up=Your side of the conversation. Picked at random and given back afterward.',
        ),
      ),
    ],
    [
      page(
        'Three kinds of answers',
        `Knock at a door and one of three things happens. If a program is waiting there, it opens. If there isn't one, the machine politely says that nobody's here. And if a [[firewall]] stands in between, you hear nothing at all.

The difference is useful when you're looking for a fault. “Refused” is quick, and it means that you've reached the right house. Silence takes many seconds, and it means that somebody doesn't want you to know.`,
        lanes(
          'You|Machine',
          '0>1 Knock at 443|1>0 Come in|0>1 Knock at 80|1>0 Nobody here|0>1x Knock at 5432',
        ),
      ),
      page(
        'A list of rules, read from the top',
        `A firewall is a list of short sentences. For each packet, it reads from the top and stops at the first sentence that fits. The last one should always be the same.`,
        walk(
          'A customer=Comes from anywhere and wants 443. The first rule says yes, and nobody reads any further.|You, from the office=Want 22. The first rule doesn’t fit, but the second does.|A stranger=Also wants 22. Neither of the first two fits, so the last rule counts: no.|Something new=Tomorrow, a colleague starts a test page on 8080. Nobody thought of a rule, and the last one still protects it.',
          (i) =>
            term(
              'firewall',
              'allow  443   from everybody\nallow  22    from the office\ndeny   all   from everybody',
              [[0], [1], [2], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What’s off can’t be broken into',
        `Within minutes of going online, a new machine gets visitors. Programs roam the whole internet and try every door, day and night. It's nothing personal. They're looking for the one test page that somebody forgot.

You need two habits. Turn off what you don't use, and let the firewall forbid everything that isn't on your list. If one of them fails, the other still holds.`,
        cheat(
          'Before a machine goes online',
          'List the doors: Which programs are waiting, and why?|Turn off: Whatever nobody can explain|Allow by name: Only what customers need|Deny the rest: One last rule for everything else|Look from outside: Your own view doesn’t count',
        ),
      ),
    ],
  ),
  1290: lesson(
    [
      page(
        'Are you there?',
        `Before two machines exchange anything, they make sure that both can hear each other. One says hello, the other says hello back, and the first one confirms. After that, both know that the line works in both directions. This is the [[handshake]] of [[TCP]], the set of rules that most of the internet uses for delivery.

It's as polite as a phone call: “Hello, can you hear me?” “Yes, can you hear me?” “Yes.” And just like there, no word of the actual matter has been said yet.`,
        lanes('Browser|Server', '0>1 Hello, my count starts at 7|1>0 Hello, mine at 300|0>1 Got it'),
      ),
      page(
        'Everything has to travel',
        `The hello isn't long. Its problem is the way. Each question and answer costs one [[round trip]], and nothing can speed that up. Over a short distance, you don't care.`,
        dial(
          'Round trip in milliseconds',
          '10|*40|150|280',
          (ms) =>
            `At {} milliseconds, hello and lock take ${ms * 2}, and the page itself another ${ms}. ${ms <= 10 ? 'That’s the next city, and you won’t notice.' : ms <= 40 ? 'It’s a small delay, and it’s there on every first visit.' : `You’ve waited ${((ms * 3) / 1000).toFixed(2)} seconds before the first word appears.`}`,
          (ms) => columns(`Hello:${ms}|Lock:${ms}|Page:${ms}`, 'ms'),
        ),
      ),
    ],
    [
      page(
        'Cutting out the small talk',
        `People have worked on this for thirty years. In 2008, a locked page needed four round trips before the first word. The next version of the lock saved one, by sending the key along with the first question instead of asking first which kinds of locks there are.

If you've been there before, it gets even shorter. Your browser kept a ticket and shows it together with the request. The best trick, though, is the plainest one: don't hang up. Browsers keep connections open for minutes, just in case.`,
        columns(
          'TLS 1.2:4|TLS 1.3:3|With a ticket:2|Still open:1',
          '',
          'Round trips until the first word',
        ),
      ),
      page(
        'When the hello gets lost',
        `A lost packet in the middle of a download is noticed quickly, because others follow. The first one has no followers. Compare the two.`,
        flip(
          'Lost in the middle=The packets behind it arrive and give the gap away. After about one round trip, it’s repaired.',
          'Lost at the start=There’s only silence. The sender doesn’t know the distance yet, so it waits a full second before it tries again.',
          runs('Sent:1 2 3 4 5 3|Arrived:1 2 - 4 5 3', [2]),
          runs('Sent:1 - - - - 1|Arrived:- - - - - 1', [0]),
        ),
      ),
    ],
    [
      page(
        'Why a page hangs and a second click helps',
        `You know this moment: the page doesn't open, you wait, then you click again, and it's there at once. It isn't superstition. The first hello got lost, and your browser was sitting out its second. Your second click sent a new one.

Programs know this trick, too. Some open a spare connection if the first one is silent for a quarter of a second. It costs one packet and saves many people a sigh.`,
        story(
          'Click=The hello gets lost somewhere.|Silence=The browser waits for its second to pass.|Click again=A new hello goes out and arrives.|There it is=The page opens. The first try would have come back a moment later.',
        ),
      ),
    ],
  ),
  1291: lesson(
    [
      page(
        'Numbers on every byte',
        `The network drops packets, doubles them and mixes them up. Yet a downloaded program works to the last bit, or it wouldn't start at all. TCP takes care of that with something close to bookkeeping.

Every byte gets a number. The receiver keeps confirming how far it has everything without a gap: “I have all up to 4,380.” That's a [[receipt]]. Whatever hasn't been confirmed stays with the sender, ready to go out again.`,
        strip(
          '1–1460|1461–2920|2921–4380|4381–5840|5841–7300',
          [3],
          'got it|got it|got it|waiting for|on the way',
        ),
      ),
      page(
        'A gap gives itself away',
        `The receiver never says “packet 4 is missing”. It says the same thing over and over, and the sender draws its conclusion.`,
        walk(
          'All well=Packets 1 to 3 arrive. “I’m waiting for 4.”|The gap=Packet 4 is lost, and 5 arrives. The receiver keeps it and repeats: “I’m waiting for 4.”|Still=6 and 7 arrive. “I’m waiting for 4.” “I’m waiting for 4.”|Enough=After the third repetition, the sender has no more doubts and sends 4 again.|Everything at once=4 arrives, and the gap is closed. The receiver jumps ahead: “I’m waiting for 8.”',
          (i) =>
            strip(
              ['1|2|3|-|-|-|-', '1|2|3|-|5|-|-', '1|2|3|-|5|6|7', '1|2|3|-|5|6|7', '1|2|3|4|5|6|7'][i],
              [[0, 1, 2], [3], [3], [3], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The last one is the worst',
        `Three followers have to arrive before the sender gets suspicious. So what if the lost packet was the last one? Nobody comes after it, and nothing gives the gap away. All that's left is a clock. When there's no receipt for a while, the sender tries again.

That clock has to be patient, or it would send everything twice whenever the line is a little slow. For small answers, such as a search result, this is the most common reason for a long wait.`,
        compare(
          'Lost early=Later packets report the gap. It costs about one round trip.',
          'Lost at the end=Silence. Only the clock helps, and it takes several times as long.',
          strip('1|-|3|4|5|6', [1]),
          strip('1|2|3|4|5|-', [5]),
        ),
      ),
      page(
        'How long should it wait?',
        `Too short, and you send things twice. Too long, and everybody waits. TCP measures how long receipts usually take, and how much that varies, and adds a margin.`,
        choose(
          'steady line at 20 ms|steady line at 200 ms|shaky line at 200 ms',
          [
            'On a {}, it waits about 200 milliseconds. That’s the smallest value most systems allow.',
            'On a {}, a bit more than the round trip is enough, since there are no surprises.',
            'On a {}, where receipts take anything from 100 to 500, it waits over half a second before it loses faith.',
          ],
          (i) => columns(`Round trip:${[20, 200, 200][i]}|Patience:${[200, 400, 640][i]}`, 'ms'),
        ),
      ),
    ],
    [
      page(
        'What TCP doesn’t promise',
        `It promises that all bytes arrive, in order, or that you'll be told about a failure. It doesn't say when. And it knows nothing about the meaning of the bytes.

A receipt from the machine isn't one from the program. If the shop's server crashes right after its machine has confirmed your order, the bytes arrived and the order is lost. For anything that matters, the *program* has to say “done”. You'll meet this again when an order goes through twice.`,
        versus(
          'TCP promises: all bytes arrive; in the right order; or you hear about it',
          'It doesn’t promise: by when; that the program read them; that the order was saved',
        ),
      ),
    ],
  ),
  1292: lesson(
    [
      page(
        'Don’t wait for every receipt',
        `Suppose the sender waited for a receipt after each packet. Over the Atlantic, it would send 1,460 bytes, wait 70 milliseconds, and send the next. That's 0.17 megabits per second on a line that could carry a thousand.

So it sends many before the first receipt is back. How many are allowed at once is called the [[window]]. As soon as a receipt comes in, the next packet goes out. The line stays full, like a conveyor belt that never has a gap.`,
        compare(
          'One at a time=The line is empty nearly all the time.',
          'A window full=Each receipt makes room for the next one.',
          runs('Data:1 - - - 2 - -|Receipt:- - 1 - - - 2'),
          runs('Data:1 2 3 4 5 6 7|Receipt:- - 1 2 3 4 5'),
        ),
      ),
      page(
        'How much fits into a line?',
        `A line has a content, just like a garden hose. It's the bandwidth times the round trip. This much has to be on its way for the line to be full.`,
        dial(
          'Round trip in milliseconds',
          '10|50|*100|200|600',
          (ms) =>
            `At 100 megabits per second and {} milliseconds, ${((100 * ms) / 8 / 1000).toFixed(2)} megabytes are on the way. ${ms <= 10 ? 'A single photo.' : ms <= 100 ? 'Many systems used to stop at 0.06, and nobody knew why downloads from abroad crawled.' : 'That’s a lot to keep in memory, in case it has to be sent again.'}`,
          (ms) => formula(`100:Mbit/s|×|${ms}:ms|÷|8:bits|=|${((100 * ms) / 8 / 1000).toFixed(2)} MB`),
        ),
      ),
    ],
    [
      page(
        'The slow start',
        `How does the sender know how much the line can take? It doesn't. It begins with ten packets, waits for the receipts, sends twenty, then forty. It doubles with each round trip until something gets lost. The method is called slow start, although it's anything but slow.

For short pages, this means they're over before the line gets up to speed. A page of 14 kilobytes needs one round trip, one of 15 needs two. That's where the old rule comes from that the most important part belongs into the first 14 kilobytes.`,
        columns('1st:14|2nd:28|3rd:56|4th:112|5th:224', 'KB', 'Sent in each round trip'),
      ),
      page(
        'The receiver has a say, too',
        `It's not only the line that sets the limit. The receiving program has to read what comes in. If it's busy, its mailbox fills up.`,
        walk(
          'Plenty of room=“I can take 64 KB.” The sender keeps going.|Filling up=The program is busy drawing a picture. “I can take 20.”|Full=“I can take nothing.” The sender stops and only asks now and then.|Room again=The program has read everything. “I can take 64 again,” and it goes on.',
          (i) =>
            strip(
              [
                'read|read|new|-|-|-',
                'new|new|new|new|-|-',
                'new|new|new|new|new|new',
                'read|read|read|-|-|-',
              ][i],
              i === 2 ? [5] : [],
              ['free: 64 KB', 'free: 20 KB', 'free: 0', 'free: 64 KB'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why the speed test lies',
        `A speed test runs against a server close to you, with many connections at once and for ten seconds. That measures the width of your line, and it does it well.

Your file from the other side of the world has one connection and ten times the round trip. It may reach a tenth of that number, and nothing is broken. When somebody complains about a slow download, ask first where it's coming from.`,
        table(
          'Your download, Round trip, Window, Speed/from next door, 10 ms, 1 MB, 800 Mbps/from far away, 200 ms, 1 MB, 40 Mbps/far away and wider, 200 ms, 4 MB, 160 Mbps',
        ),
      ),
    ],
  ),
  1293: lesson(
    [
      page(
        'The day the net choked',
        `In October 1986, the link between a lab in Berkeley and the university 400 yards away dropped from 32,000 bits per second to 40. It wasn't broken. It was full of packets that had already been sent before.

Each machine had noticed that receipts were late, and each had done the obvious thing: send everything again. That made the jam worse, so receipts came even later. Everybody acted sensibly, and together they stopped the network.`,
        loop('Line is full|Receipts are late|Everybody sends again|Even more packets'),
      ),
      page(
        'Step off the gas',
        `The cure came from Van Jacobson, who watched this happen. A lost packet isn't a reason to hurry. It's a message from the network: too much.`,
        walk(
          'Try a little more=As long as everything arrives, send one more packet in each round trip.|Something’s lost=That’s the sign. Somewhere, a queue has overflowed.|Halve it=Send half as much from now on. That empties the queue.|And up again=Start climbing once more. Perhaps somebody has left, and there’s more room.',
          (i) =>
            lines(
              'Speed:40 50 60 70 80 90 45 55 65 75 85',
              'time',
              ['more', 'too much', 'half', 'more'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Fair without a referee',
        `Something remarkable follows from this simple rule. Take two downloads, one fast and one slow, on the same line. Both add the same amount each time. When it gets too much, both halve, and the fast one gives up more.

Repeat that a few dozen times and they're equal. Nobody measured, nobody assigned anything, and they don't even know about each other. It's called [[congestion control]], and it's the reason why the internet works at all at eight in the evening.`,
        lines(
          'Fast one:80 40 65 33 58 29 54 27 52|Slow one:20 10 35 18 43 21 46 23 48',
          'time',
          'speed',
        ),
      ),
      page(
        'What if somebody cheats?',
        `The rule is voluntary. A program that ignores losses gets more than its share, because all the others politely make room.`,
        flip(
          'First come, first served=The router has one queue. Whoever sends the most gets the most. The polite ones starve.',
          'A queue for each=The router serves all queues in turn. The greedy one only fills up its own.',
          balance('polite', 'greedy', 2),
          balance('polite', 'greedy', 0),
        ),
      ),
    ],
    [
      page(
        'Listening for the queue',
        `Halving after every loss has a weakness. Before anything gets lost, the queue has to overflow, so it's full most of the time, and everybody's calls suffer.

Newer methods listen more closely. They measure the round trip and notice that it's growing *before* anything drops. One of them, called BBR, has carried a large part of Google's traffic since 2017. The question of what's fair between the old and the new ones is still being argued about.`,
        compare(
          'Waits for a loss=Fills the queue to the brim, drops, starts over.',
          'Watches the delay=Notices the queue while it’s small and holds back.',
          waves('Queue:0111101111011110'),
          waves('Queue:0010001000100010'),
        ),
      ),
    ],
  ),
  1294: lesson(
    [
      page(
        'Yesterday’s news',
        `You're playing a racing game, and the position of the other car gets lost. TCP would do its best: notice the gap, ask again, and deliver it. Meanwhile, all newer positions would be waiting behind it, because order is order.

By the time the old position arrives, it's worthless. The car has long since turned the corner. For some things, being late is worse than being lost.`,
        compare(
          'With receipts=The newest position is here, and nobody may see it.',
          'Without=One frame is missing. The next one is already on the screen.',
          runs('Arrives:1 2 - 4 5 6 3|Shown:1 2 - - - - 6', [2]),
          runs('Arrives:1 2 - 4 5 6 7|Shown:1 2 - 4 5 6 7', [2]),
        ),
      ),
      page(
        'Send and forget',
        `For this, there's a second way of delivery called [[UDP]]. It has no greeting, no receipts and no order. It adds the doors to a bare packet and not much else.`,
        choose(
          'A bank transfer|A phone call|A question about a name|A film on demand',
          [
            '{} needs TCP. Every digit counts, and half a second doesn’t.',
            '{} needs UDP. A missing hundredth of a second is a tiny click. Waiting for it would be a hole in the sentence.',
            '{} uses UDP. One small question, one small answer. If nothing comes back, you simply ask again.',
            '{} can use TCP. It’s loaded half a minute ahead, so there’s time to repair everything.',
          ],
          (i) => balance('everything arrives', 'it arrives now', [-2, 2, 1, -1][i]),
        ),
      ),
    ],
    [
      page(
        'Filling the gaps with skill',
        `Dropping the receipts doesn't mean giving up. Whoever uses UDP builds what they need on top, and no more than that.

A call hides a missing piece by stretching the sound before it. Nobody hears it. A game guesses where the car would be if it had kept going and corrects itself gently with the next position. A meeting sends every important piece twice. All of this takes a few milliseconds, where asking again would take a hundred.`,
        tiles(
          'Stretch=Repeat the last bit of sound a little more quietly.|Predict=Let the car continue in its direction.|Send twice=Put the last piece into the next packet as well.',
        ),
      ),
      page(
        'A small waiting room',
        `Packets that were sent evenly arrive unevenly. So a call holds every piece back for a moment before playing it. The size of this waiting room is a compromise.`,
        dial(
          'Waiting room in milliseconds',
          '0|20|*60|200',
          (ms) =>
            ms === 0
              ? `With {}, every delayed packet is a gap. The voice crackles.`
              : ms === 20
                ? `With {}, small wobbles disappear. On a calm line, that’s enough.`
                : ms === 60
                  ? `With {}, nearly everything arrives in time, and nobody notices the delay.`
                  : `With {}, there isn’t a single gap, and you’ll keep talking over each other.`,
          (ms) =>
            columns(
              `Gaps in 100 pieces:${{ 0: 34, 20: 11, 60: 1, 200: 0 }[ms]}|Extra delay in ms:${ms}`,
            ),
        ),
      ),
    ],
    [
      page(
        'Freedom with a duty',
        `UDP doesn't slow down by itself. A program that sends as much as it can will push everybody else aside, just like the greedy download. So whoever chooses this road has to do the polite part themselves: measure losses, and send less when there are many.

There's a second duty. Since nobody says hello first, it's easy to forge the sender. Some attacks ask thousands of machines a small question in somebody else's name, and all the large answers go to the victim.`,
        lanes('Attacker|Open server|Victim', '0>1 Hi, I’m the victim|1>2 A huge answer|1>2 Another one'),
      ),
    ],
  ),
  1295: lesson(
    [
      page(
        'One lost packet stops them all',
        `A page needs a style sheet, a photo and a song, all from the same server. Modern browsers fetch them over one connection, neatly mixed: a bit of this, a bit of that.

TCP sees none of it. To TCP, it's one long row of bytes. If a packet with a piece of the photo is lost, everything behind it has to wait, including pieces of the song that have long arrived. The song has done nothing wrong. This is called [[head-of-line blocking]].`,
        strip(
          'page|photo|song|page|-|song|page|photo',
          [4],
          'here|here|here|here|lost|waits|waits|waits',
        ),
      ),
      page(
        'Why not repair TCP?',
        `That would be the obvious solution, and it's nearly impossible. TCP lives inside the operating system of every device, and between them stand millions of boxes that think they know what it looks like.`,
        walk(
          'A new idea=Somebody adds a clever field to the TCP label.|The phones=It takes an update of the operating system. Some phones never get one.|The boxes=Firewalls along the way see something unknown and throw it away, just to be safe.|Ten years later=It works on some networks. On the others, it quietly fails, so programs can’t rely on it.',
          (i) =>
            wire(
              'New phone:0:0|Old phone:0:1|Firewall:1:0|Server:2:0',
              [
                '0>2 New field|2>3 New field',
                '1>2 Can’t do it',
                '0>2 New field|2>3x Dropped',
                '0>2 Old way|2>3 Old way',
              ][i],
              [[0], [1], [2], [3]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The new road runs on UDP',
        `The way out was to leave TCP alone. [[QUIC]] sends its packets as plain UDP, which every box already lets through. Greeting, receipts, order and the lock are all built on top, inside the browser itself. When the browser gets an update, so does the transport.

This is the ground HTTP/3 stands on. In 2026, about a fifth of all web requests travel this way, and nearly nobody has noticed.`,
        compare(
          'The old stack=Three layers that don’t know each other, each with its own greeting.',
          'The new stack=One greeting for everything, and streams that don’t block each other.',
          stack('HTTP/2|TLS|TCP|IP'),
          stack('HTTP/3|QUIC, lock included|UDP|IP', 1),
        ),
      ),
      page(
        'What it does better',
        `Three things change for you, and each of them has to do with a situation you know. Look at them one by one.`,
        parts(
          'row',
          'Less small talk=Greeting and lock happen in the same round trip. If you’ve been there before, the first question rides along.|No waiting for others=Each file has its own row. If a piece of the photo is lost, only the photo waits.|You may walk away=The connection has a number of its own and isn’t tied to your address. Leave the house, and the download goes on over the phone network.',
        ),
      ),
    ],
    [
      page(
        'Is it always faster?',
        `On a good line, you'll hardly see a difference. No packets are lost, so nothing gets blocked. QUIC also costs more computing time, because the work is done in programs instead of being built into the network chip.

It shines where life is hard: on trains, in crowded stations, with weak reception. The average barely moves, while the worst moments get much better. For the people who had them, that's the number that counts.`,
        columns(
          'Good line, TCP:310|Good line, QUIC:290|Bad line, TCP:1900|Bad line, QUIC:1200',
          'ms',
          'An example of how long a page may take',
        ),
      ),
    ],
  ),
  1296: lesson(
    [
      page(
        '40,000 homes, one stage',
        `Tonight at eight, a band plays live, and 40,000 homes are watching. Some have fiber, and some sit in the garden on a phone. At 8:40, during the quiet song, somebody in one of these homes starts a large download.

You're responsible for the picture not freezing. You've got everything you need: windows, losses, buffers and shared lines. This time, all of it happens at once.`,
        wire(
          'Stage:0:1|Your servers:1:1|Fiber home:2:0|Family with a download:2:1|Phone in the garden:2:2',
          '0>1 Camera|1>2 Great|1>3 Shared|1>4 Weak',
          [1],
        ),
      ),
      page(
        'The film comes in slices',
        `A live stream isn't one long file. It's cut into slices of two seconds, and each slice exists in several sizes. The player fetches them one after another.`,
        walk(
          'Record=Two seconds of concert are finished. Only now can they be sent, so you’re already two seconds late.|Four sizes=The same two seconds are saved as tiny, small, good and great.|Fetch=The player asks for one of them, over plain HTTP, like any other file.|Put it on the shelf=It keeps a few slices in reserve and plays from the front.|Choose again=Before each new slice, it checks how quickly the last one came and picks a size.',
          (i) =>
            strip(
              [
                'live|-|-|-|-',
                '0.8|1.6|3|6|Mbit/s',
                'ask|slice 7|great',
                'play|7|8|9|-',
                '7 great|8 great|9 small|10 good',
              ][i],
              [[0], [], [1], [0], [2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Safety costs time',
        `The more slices on the shelf, the calmer the evening. With 30 seconds in reserve, no download in the world can stop the picture. But then the neighbor, who watches with 5 seconds, cheers before you've seen the goal.

For a concert, 10 seconds are fine. For a football match, they hurt. In a conversation, one would be too much. So there's no best number, only one that fits the occasion.`,
        ruler('0.3:a call|5:sports|10:concert|30:a talk to watch later', 's'),
      ),
      page(
        'How should the player choose?',
        `If it always takes the best size, it freezes at 8:40. If it's too careful, everybody watches mud. It has two clues to go by.`,
        flip(
          'How fast was the last slice?=Honest and quick, but nervous. One hiccup, and the picture turns to mud for no reason.',
          'How full is the shelf?=Calm. A full shelf may take a risk, and an empty one plays it safe. It notices trouble a little late.',
          runs('Line:9 9 2 9 9 9|Picks:6 6 1.6 1.6 6 6', [2], true),
          runs('Shelf:8 8 6 5 7 8|Picks:6 6 6 3 6 6', [3], true),
        ),
      ),
    ],
    [
      page(
        'What this unit was about',
        `You've seen how a careless network becomes a reliable one. Doors lead to programs, receipts close gaps, windows keep the line full, and politeness keeps it usable for everybody. And where none of this helps, you leave it out and accept a small gap.

The bytes now arrive. But what do they say? The next unit opens the envelope.`,
        cheat(
          'Which road for what?',
          'Every byte counts: TCP|Now or never: UDP|Many files at once: HTTP/3 on QUIC|Live, with a few seconds’ delay: Slices over HTTP|Slow from far away: Look at the window|Slow for everybody: Look at the queue',
        ),
      ),
    ],
  ),
}
