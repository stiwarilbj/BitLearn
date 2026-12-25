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
  chips,
  trio,
  strip,
  ruler,
  columns,
  compare,
  lengths,
  tiles,
  story,
  lines,
  atlas,
  cascade,
  letter,
  nest,
  table,
  term,
  wire,
  runs,
  formula,
  waffle,
  steps,
} from '../../read/model.ts'

export default {
  1265: lesson(
    [
      page(
        'Before your finger is up again',
        `You tap a link to a lamp shop. By the time you lift your finger, a message has left your phone, and within a quarter of a second it has been to several machines, some of them in other countries. Then the lamps appear, as if they had been there all along.

This is one such visit, piece by piece. Every bar is a small errand that somebody runs for you, and most of them have to wait for the one before.`,
        cascade(
          'Find the address:3:22|Shake hands:25:40|Agree on a lock:65:40|Ask for the page:105:95|Fetch the pictures:200:60!',
          'Words on the screen:200',
        ),
      ),
      page(
        'Follow the tap',
        `Five helpers are involved, and none of them knows the whole story. Go through the visit slowly and watch who is busy.`,
        walk(
          'Out of the house=Your phone turns the tap into a small message and sends it to the [[router]], the box that connects your home to the outside.|What’s the number?=Machines find each other by numbers, and `shop.example` is a name. A [[name server]] looks it up.|Is anybody there?=Your phone greets the shop’s [[server]] and waits for a reply. Then the two agree on a lock, so that nobody can listen.|The page, please=Now comes the real question. The server puts the page together and sends it back.|And the pictures=The page mentions six photos. They live on another server, so the phone asks once more.',
          (i) =>
            wire(
              'Phone:0:1|Router:1:1|Name server:2:0|Shop:2:1|Pictures:2:2',
              ['0>1 Tap', '1<>2 Number?', '1<>3 Hello', '1<>3 Page', '1<>4 Photos'][i],
              [[1], [2], [3], [3], [4]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Each one knows very little',
        `What surprises most people is how little each helper is told. The router doesn't know that you want a lamp. The name server knows the name of the shop but not the page. And the shop has no idea which cables brought you there.

This is on purpose. A helper that knows only its own job can be replaced, copied and repaired without asking the others. The internet grew from four machines to billions this way, and nobody ever had to switch it off for a rebuild.`,
        table(
          'Helper, Its one job, What it never learns/Router, Pass the message on, What the message says/Name server, Turn a name into a number, Which page you want/Shop’s server, Put the page together, Which way you came/Picture server, Hand out photos, What you buy',
        ),
      ),
      page(
        'Error messages are addresses',
        `When a page won't open, the text in the browser tells you which errand failed. Everything before it must have worked. That narrows the search down more than most people think.`,
        choose(
          'You’re offline|Can’t find the server|Not private|Took too long|404',
          [
            '“{}” means that the message never left your home. Look at the Wi-Fi first.',
            '“{}” means that nobody knew a number for the name. The name is misspelled, or its entry is gone.',
            '“{}” means that a machine answered, but it couldn’t prove that it’s the right one.',
            '“{}” means that the number is known, and nobody picked up. The server is off, or a wall stands in the way.',
            '“{}” is good news, in a way. The server is up and talking to you. It only lacks this one page.',
          ],
          (i) =>
            strip(
              'Home|Name|Greeting|Lock|Page',
              [[0], [1], [3], [2], [4]][i],
              'router|DNS|server|certificate|answer',
            ),
        ),
      ),
    ],
    [
      page(
        'Seven parts of one trip',
        `This course follows the trip from the first meter to the last. You'll move a router around a flat, cut a cable in the sea, type requests by hand, listen in on a café and build a page that opens in a tunnel. Whatever can be tried out, you'll try out.

At the end, you put all of it together again. The same quarter of a second will look very different by then.`,
        steps('A click goes out|Addresses|Names|Delivery|HTTP|Trust|Speed'),
      ),
    ],
  ),
  1266: lesson(
    [
      page(
        'An empty line, paid in full',
        `For most of the last century, a phone call got a line of its own from one end to the other. While you were thinking, the line waited with you. For a conversation that's fine, because somebody is usually talking.

Reading a web page is different. You load it in a second and then read for half a minute, and the line would sit there doing nothing. Reserving it would be like closing a road for one car.`,
        waffle('Loading:3|Reading in silence:97'),
      ),
      page(
        'A photo in a thousand pieces',
        `The internet does it another way. It cuts everything into small [[packets|packet]], and packets from everybody take turns on the same line. Follow a photo of 1.4 megabytes.`,
        walk(
          'Cut=The photo is cut into about 1,000 pieces of up to 1,460 bytes each.|Label=Every piece gets the address of the receiver and a number, so that it can travel alone.|Mix=On the line, your pieces travel between those of your neighbors. Nobody waits for anybody else to finish.|Sort=At the other end, the numbers put the pieces back in order.|Repair=Piece 3 is missing. Only this one is sent again, not the entire photo.',
          (i) =>
            [
              strip('1|2|3|4|…|1000', [0, 1, 2, 3]),
              strip('1 to you|2 to you|3 to you|4 to you', [0]),
              strip('1|Ben|2|Mia|Mia|3|Ben|4', [0, 2, 5, 7]),
              strip('1|2|-|4|…|1000', [2]),
              strip('1|2|3|4|…|1000', [2]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Luck that adds up',
        `Sharing works because people rarely want something at the same moment. Imagine a line with room for ten busy homes, while each home is busy a tenth of the time. Reserved parts would serve ten homes. With packets, 35 homes can share the line, and only four moments in 10,000 are too full.

The more people share, the better their ups and downs cancel out. It's the same reason why a large bakery throws away a smaller share of its bread than a small one.`,
        columns(
          '30 homes:0.01|40 homes:0.15|50 homes:0.94|60 homes:3.4',
          '%',
          'Moments when more than ten are busy at once',
        ),
      ),
      page(
        'What happens when it’s full',
        `Packets that find the line busy wait in a [[queue]] inside the router. A short queue is harmless. A full one has no room for the next packet, and it's simply dropped. Move the slider.`,
        dial(
          'Homes that send at once',
          '6|*10|12|16|24',
          (n) =>
            n <= 10
              ? `With {} busy homes, everything passes through right away. The queue is empty.`
              : n < 16
                ? `With {}, a queue builds up. Pages open a little later, and nobody complains.`
                : `With {}, the queue overflows. Some packets are lost and have to be sent again, which adds even more traffic.`,
          (n) =>
            strip(
              Array.from({ length: 8 }, (_, i) => (i < (n - 10) * 0.9 ? 'waits' : '-')).join('|'),
              n >= 16 ? [7] : [],
              n >= 16 ? '||||||||full' : '',
            ),
        ),
      ),
    ],
    [
      page(
        'A promise nobody makes',
        `Sharing has a price, and it's worth knowing. The network does its best, and it promises nothing. A packet can arrive late, twice, in the wrong order or not at all.

All the comfort you're used to is built on top of that, by the two machines at the ends. They count, wait, sort and ask again. The middle stays simple and fast. This division of labor will come back in nearly every unit.`,
        versus(
          'The network in the middle: passes packets on; does its best; promises nothing',
          'The machines at the ends: count and sort; ask for what’s missing; keep secrets',
        ),
      ),
    ],
  ),
  1267: lesson(
    [
      page(
        'Two numbers, not one',
        `“Fast internet” mixes up two things. [[Bandwidth]] says how much fits through per second, like the number of lanes on a road. [[Latency]] says how long one car needs for the way, no matter how many lanes there are.

Ads only ever mention the first one. Yet when a page feels sluggish, the second one is often to blame. More lanes don't bring the other city closer.`,
        compare(
          'Bandwidth=How much arrives per second once it’s flowing. Counted in megabits per second.',
          'Latency=How long until the first piece arrives. Counted in milliseconds, there and back.',
          runs('Lane 1:A A A A|Lane 2:B B B B|Lane 3:C C C C'),
          ruler('0:you ask|20:first piece', 'ms'),
        ),
      ),
      page(
        'When does the wide line help?',
        `The time for a download is the wait for the first piece plus the size divided by the bandwidth. Which part matters depends on what you're loading. These numbers are for a line with 100 megabits per second and 40 milliseconds of latency.`,
        dial(
          'Size in kilobytes',
          '2|*50|500|5000|500000',
          (kb) => {
            const flow = (kb * 8) / 100
            return `{} kilobytes flow for ${flow < 1 ? flow.toFixed(2) : Math.round(flow).toLocaleString('en-US')} milliseconds, after 40 of waiting. ${flow < 10 ? 'A line with ten times the lanes wouldn’t change a thing.' : flow < 60 ? 'Now both parts count about the same.' : 'Here, a wider line pays off.'}`
          },
          (kb) =>
            columns(`Waiting:40|Flowing:${(kb * 8) / 100 < 1 ? 0.2 : Math.round((kb * 8) / 100)}`, 'ms'),
        ),
      ),
    ],
    [
      page(
        'Never underestimate a van',
        `A film archive wants to move 20,000 terabytes to another city. Over a very good home line of 1,000 megabits per second, that takes five years. A van full of disks does it in an afternoon.

Computer people have joked about this for decades, and cloud companies have rented out boxes full of disks for exactly this purpose. The van has the worst latency imaginable and a bandwidth that no cable can match.`,
        lengths('Home line, days:1852|Van, days:0.17', 'days', '20,000 terabytes over 300 kilometers'),
      ),
      page(
        'Forty small questions',
        `Now for the opposite case. Many pages don't ask one large question but dozens of small ones, each of which has to wait for the previous answer. Then latency gets multiplied.`,
        race(
          'Fiber, 12 ms:480|Phone, 45 ms:1800|Satellite, 600 ms:24000',
          'ms',
          'Forty questions, one after the other. The satellite line is wider than the phone’s, and it doesn’t help at all.',
        ),
      ),
    ],
    [
      page(
        'What you can do about each',
        `Bandwidth can be bought. Latency can only be avoided. That's why so much of what you'll see later has the same goal, which is to ask less often or to ask somebody nearer.

Before you upgrade anything, find out which of the two is holding you up. A slow download points to bandwidth. A page that thinks for a while and then appears all at once points to latency.`,
        cheat(
          'Slow in which way?',
          'Large files crawl: A wider line, smaller files|Pages hesitate: Fewer questions, a server closer by|Calls stutter: Neither. Look for a full queue|Fine at noon, bad at eight: The line is shared, and everybody is home',
        ),
      ),
    ],
  ),
  1268: lesson(
    [
      page(
        'Down there, not up there',
        `Ask people where the internet travels between continents, and most of them point to the sky. In fact, about 99 percent of the traffic between countries runs through cables on the sea floor. Most are about as thick as a garden hose. Inside, a few hair-thin threads of glass carry light.

The first cable across the Atlantic carried telegraph messages in 1858. It worked for three weeks.`,
        atlas(
          'New York>London:56 ms|São Paulo>New York:77 ms|Lagos>London|Marseille>Mumbai|Mumbai>Singapore|Singapore>Tokyo|Singapore>Sydney',
        ),
      ),
      page(
        'The speed limit',
        `Light needs time. In glass, it covers about 200 kilometers per millisecond, a third less than in empty space. A question and its answer travel the distance twice, and no engineer on Earth can change that.`,
        choose(
          'the next town|the other coast|across the Atlantic|to the other side of the world',
          [
            'For {}, about 100 kilometers away, the limit is 1 millisecond. You’ll never notice.',
            'For {}, New York to Los Angeles, it’s 39 milliseconds at the very least.',
            'For {}, London to New York, it’s 56. In practice, about 70, because cables don’t run straight.',
            'For {}, London to Sydney, it’s 170. A page that asks ten questions in a row needs nearly two seconds.',
          ],
          (i) =>
            ruler('1:next town|39:coast|56:ocean|170:far side|' + [1, 39, 56, 170][i] + ':you', 'ms'),
        ),
      ),
    ],
    [
      page(
        'Why the satellite can feel slow',
        `The classic satellite hangs 35,786 kilometers above the equator, because at that height it circles as fast as the Earth turns and seems to stand still. One dish, pointed once, is enough. But every question goes all the way up and down, and so does the answer. That alone costs about half a second.

Newer networks fly at around 550 kilometers, more than sixty times lower. They're quick, and the price is that thousands of them are needed, because each one is gone after a few minutes.`,
        ruler('550:new networks|2000:low orbit ends|35786:stands still', 'km', true),
      ),
      page(
        'Three ways to a mountain hut',
        `Suppose a hut in the mountains wants to be online. None of the options is simply the best one. Each answers a different question.`,
        parts(
          'row',
          'Dig a cable=Unbeatable speed for decades. Costs tens of thousands per kilometer in rock, for twelve guests.|Radio from the valley=Two dishes that see each other. Quick to build, and heavy snow weakens the link.|Low satellites=Works anywhere with a free view of the sky, at 25 to 50 milliseconds. A monthly fee, and the sky is shared.|High satellite=One dish, any place, any weather but the worst. Fine for mail, painful for a call.',
        ),
      ),
    ],
    [
      page(
        'Ships that fix the sea',
        `Cables break all the time, about three or four times a week somewhere in the world. Sharks get the blame, but it's nearly always people: fishing nets and anchors cause most of the damage. A repair ship sails out, pulls both ends up from the bottom and joins them on deck, thread by thread.

You rarely notice, because traffic takes another cable until then. Where there's only one, a whole country can go quiet.`,
        waffle('Fishing, anchors and other people:80|Everything else:20'),
      ),
    ],
  ),
  1269: lesson(
    [
      page(
        'The weakest meters',
        `A message crosses an ocean without a scratch and then gets lost between the hall and the kitchen. The last few meters are the hardest part of the whole trip, because here the signal leaves the glass and has to cross open air.

Air isn't yours alone. Your router shares it with the neighbors' routers, with headphones, with a baby monitor and with the microwave, which happens to work on nearly the same frequency.`,
        lines(
          'Slow band:90 78 62 45 30 18|Fast band:100 70 40 18 5 1',
          'rooms between you and the router',
          'signal',
        ),
      ),
      page(
        'Two bands, two characters',
        `Most routers speak on two or three bands. They behave so differently that it's worth knowing which one your laptop is using.`,
        flip(
          '2.4 GHz=Goes through walls and reaches the garden. It has room for only three networks side by side, so in an apartment building everybody talks over everybody else.',
          '5 GHz=Carries several times as much and has far more room. Two solid walls, and it’s gone.',
          columns('Same room:90|Next room:75|Garden:30', 'Mbit/s'),
          columns('Same room:600|Next room:240|Garden:0', 'Mbit/s'),
        ),
      ),
    ],
    [
      page(
        'One at a time, please',
        `On a cable, sending and receiving happen side by side. In the air, only one device can talk at a time on each channel. Everybody else waits, listens until it's quiet, and then waits a little longer by chance, so that two don't start together.

A slow device makes it worse. It needs more airtime for the same message, and all the others sit through it. One old printer at the far end of the house can hold up the film in the living room.`,
        runs('Laptop:A - - - A - -|Printer:- P P P - - -|TV:- - - - - T T', [1, 2, 3]),
      ),
      page(
        'Where to put the box',
        `Routers usually end up where the cable comes out of the wall: on the floor, in a corner, behind the television. It's about the worst place there is. Go through the usual suspects.`,
        parts(
          'grid',
          ':house: On the floor=The signal spreads like a flat doughnut. From the floor, half of it warms the basement.|:lock: In a cabinet=Wood costs a little. Metal costs nearly everything.|Next to the fish tank=Water swallows these waves. It’s how a microwave oven works.|Concrete and tiles=The steel in the concrete and the foil behind the tiles are walls for radio, too.|:up: High and central=On a shelf in the middle of the flat, with as few walls as possible to each room.',
        ),
      ),
    ],
    [
      page(
        'Is it the Wi-Fi or the line?',
        `People often call the provider when the trouble is ten steps away. A simple test tells the two apart. Stand next to the router and measure, then measure where you usually sit.

If both numbers are poor, it's the line. If only the second one is, no contract will help. Move the router, add a second one, or run a cable to whatever doesn't move. A television has no reason to be on the air.`,
        table(
          'At the router, On your sofa, Where to look/Good, Good, Nowhere: all is well/Good, Poor, Walls and distance/Poor, Poor, The line or the router itself',
        ),
      ),
    ],
  ),
  1270: lesson(
    [
      page(
        'A letter with four envelopes',
        `Before your message leaves, it's put into an envelope, and that one into another, and so on. Each envelope has a label for one particular reader. Nobody opens more than their own.

The names of the envelopes sound dry, and you'll meet them for the rest of your life with computers. From the outside in, they are the local network, IP, TCP and the lock. In the middle lies what you actually wanted to say.`,
        nest(
          'Wi-Fi or Ethernet:to the next box|IP:to a machine far away|TCP:to one program on it|TLS:for its eyes only|HTTP:Lamps, please',
          4,
        ),
      ),
      page(
        'Who opens what?',
        `Follow the packet through the hands it passes. At each stop, somebody reads the one label that's meant for them and hands the rest on.`,
        walk(
          'Your router=Takes off the outer envelope, which said “to the router”. It reads the next label and picks a direction.|The next router=Finds a new outer envelope, made for this short stretch only. It reads the address and passes the packet on.|The shop’s machine=“That’s me.” It opens the address envelope, sorts the pieces and sends receipts.|The shop’s web server=Opens the lock with its key. Now, for the first time, somebody can read the request.',
          (i) =>
            nest(
              'Wi-Fi or Ethernet:changed at every stop|IP:the same all the way|TCP:for the two machines|TLS:for the two programs|HTTP:Lamps, please',
              [0, 1, 2, 3][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The labels weigh something',
        `Each label costs a few bytes, about 80 in total. For a full packet of 1,438 bytes, that's around five percent. For a single letter typed into a chat, it's 99 percent: one byte of message, eighty of wrapping.

So programs avoid sending crumbs. A text editor that works over the network collects your keystrokes for an instant and sends a handful at once. The [[overhead]] stays the same, and it's shared by more letters.`,
        lengths('One letter:98.8|A short sentence:50|A full packet:5.3', '% labels'),
      ),
      page(
        'Swap one, keep the rest',
        `Here's what the envelopes are good for. When something new comes along, only one of them changes, and all the others never notice.`,
        choose(
          'Wi-Fi replaces the cable|IPv6 replaces IPv4|TLS 1.3 replaces TLS 1.2|a new kind of page appears',
          [
            'If {}, only the outermost envelope is a different one. Your browser doesn’t know and doesn’t care.',
            'If {}, the address label gets longer. The routers have to learn it. The shop’s page stays as it is.',
            'If {}, both ends agree on a better lock. Not one router in between had to be touched.',
            'If {}, only the letter in the middle changes. The network carries it like any other.',
          ],
          (i) => chips('Wi-Fi|IP|TCP|TLS|HTTP', [i === 3 ? 4 : [0, 1, 3][i]]),
        ),
      ),
    ],
    [
      page(
        'Layers as a way to search',
        `The envelopes also make a good checklist when something is broken. Start at the outside and work inward. Is there a signal? Do you have an address? Does the other machine answer? Is the lock all right? And only then: is the page itself wrong?

Most people begin in the middle, with the page, because that's what they see. The trouble is usually further out.`,
        cheat(
          'From the outside in',
          'Signal: Is the Wi-Fi connected?|Address: Did this device get one?|Way: Does ping get an answer?|Name: Does dig find a number?|Lock: Is the certificate still good?|Page: What does the server say?',
        ),
      ),
    ],
  ),
  1271: lesson(
    [
      page(
        'Who do you call?',
        `There is no head office of the internet. It's a network of networks, more than 70,000 of them that take part in routing: providers, universities, banks, a few giant video companies. Each one belongs to somebody and is run by its own rules.

What holds them together is a set of agreements about how to pass on each other's packets. Your message to a friend may cross five companies that have never heard of you.`,
        wire(
          'You:0:2|Your provider:0:1|A big carrier:1:0|An exchange:1:1|Friend’s provider:2:1|Friend:2:2',
          '0<>1 Contract|1<>2 Pays|1<>3 Meets|2<>4 Pays|3<>4 Meets|4<>5 Contract',
          [1, 4],
        ),
      ),
      page(
        'Two kinds of deals',
        `When two networks connect, somebody has to decide who pays for the cable and the traffic. In the end, there are only two answers.`,
        flip(
          'Transit=A small network pays a large one to reach *everybody*. It’s billed by the amount of traffic, like water. This is called [[transit]].',
          'Peering=Two networks of similar weight swap traffic for *their own* customers directly, usually for free. Both save the bill to the carrier. This is [[peering]].',
          wire('Small one:0:0|Carrier:1:0|Everybody:2:0', '0>1 Pays|1<>2 Reaches', [1]),
          wire('Network A:0:0|Network B:1:0', '0<>1 Swap', [0, 1]),
        ),
      ),
    ],
    [
      page(
        'A room full of cables',
        `In Frankfurt, Amsterdam, São Paulo and a few hundred other cities, there are buildings where networks meet. An [[internet exchange]] is, at its heart, a very large switch. Everybody runs one cable to it and can then swap packets with hundreds of others.

Without it, two providers in the same street might send each other's mail through another country. Several African cities saw delays drop from hundreds of milliseconds to a handful once they had an exchange of their own.`,
        compare(
          'Without an exchange=Everybody pays somebody in the middle, for every gigabyte.',
          'With an exchange=One cable each, and what they swap costs nothing extra.',
          wire(
            'Net A:0:0|Net B:2:0|Net C:0:2|Net D:2:2|Carrier:1:1',
            '0>4 Pays|1>4 Pays|2>4 Pays|3>4 Pays',
          ),
          wire(
            'Net A:0:0|Net B:2:0|Net C:0:2|Net D:2:2|Exchange:1:1',
            '0<>4 Free|1<>4 Free|2<>4 Free|3<>4 Free',
            [4],
          ),
        ),
      ),
      page(
        'Films next door',
        `Video is the largest part of all traffic by far. The big companies noticed that it's cheaper to ship the films once than to send them a million times. So they place boxes full of popular films inside the providers' own buildings.`,
        dial(
          'Homes that watch the same film tonight',
          '1|100|*2000|50000',
          (n) =>
            `{} ${n === 1 ? 'home needs' : 'homes need'} ${(n * 5).toLocaleString('en-US')} gigabytes. From far away, all of it crosses the expensive line. With a box next door, it’s 5 gigabytes, once.`,
          (n) => columns(`From far away:${n * 5}|Box next door:5`, 'GB'),
        ),
      ),
    ],
    [
      page(
        'Rules without a ruler',
        `Somebody still has to agree on what a packet looks like. For that, there's the IETF, a group anybody can join. Its documents are called RFCs, short for “request for comments”, and there are more than 9,000 of them. An old saying there goes: “We believe in rough consensus and running code.”

Names and numbers are handed out by ICANN and five regional offices. Neither group can switch the internet off, and that was the plan from the start.`,
        tiles(
          'IETF=Writes the rules for how machines talk, in documents that anybody can read.|ICANN=Keeps the list of names such as `.org`, and coordinates the numbers.|Regional offices=Five of them hand out blocks of addresses, each for its part of the world.',
        ),
      ),
    ],
  ),
  1272: lesson(
    [
      page(
        'Can you hear me now?',
        `The picture freezes, the voice turns into a robot, and somebody says the sentence that everybody has said. A call is the strictest test for a connection. It can't load ahead, because the next second hasn't happened yet.

Three things ruin it. Packets take too long, or they take uneven amounts of time, or they don't arrive. Usually it's the second one, called [[jitter]], and it's the one that nobody thinks of.`,
        compare(
          'Even=Every packet takes 60 milliseconds. The voice sounds as if you were next door.',
          'Uneven=The average is also 60, but some take 200. The voice breaks up.',
          runs('Sent:1 2 3 4 5 6 7|Heard:1 2 3 4 5 6 7'),
          runs('Sent:1 2 3 4 5 6 7|Heard:1 - 2 3 - - 4', [1, 4, 5]),
        ),
      ),
      page(
        'Measure in three places',
        `A single speed test says that something is wrong, but not where. Send small test packets to three places instead, one behind the other, and compare. The command for it is \`ping\`.`,
        walk(
          'To your router=2 milliseconds, very even. Your Wi-Fi is fine.|To your provider=11 milliseconds, still even. So the line out of the house is fine as well.|To the meeting=48 on some, 210 on others, and one is missing. The trouble starts behind your provider.',
          (i) =>
            term(
              '~',
              [
                '$ ping 192.168.1.1\ntime=2.1 ms\ntime=1.9 ms\ntime=2.2 ms\ntime=2.0 ms',
                '$ ping gw.fiber.example\ntime=11.2 ms\ntime=10.8 ms\ntime=11.5 ms\ntime=11.0 ms',
                '$ ping meet.example\ntime=48.3 ms\ntime=210.7 ms\n! no answer\ntime=51.9 ms',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The upload that blocks the door',
        `A favorite culprit is a harmless upload. Somebody sends holiday videos to the cloud, and the router lines up the packets faster than the line can take them. The queue grows to a quarter of a second, and every word of your call has to stand in it.

Engineers call it [[bufferbloat]]. The cure is a router that lets small, urgent packets go first and tells the upload to slow down early. Many have a switch for it under names like “smart queue” or “prioritize calls”.`,
        runs('Voice:- - - - V - - - V|Upload:U U U U - U U U -', [4, 8]),
      ),
      page(
        'Read the three rows',
        `The numbers are milliseconds for six test packets to each place. Look for the first row that turns restless. Whatever is further away inherits the trouble, so the rows behind it say nothing new.`,
        choose(
          'the router|the provider|the meeting|none of them',
          [
            'If {} turns restless first, it’s your air. Move closer, change the band, or plug in a cable.',
            'If {} is the first, your own line is full. Look for an upload, and let calls go first.',
            'If {} is the first, it’s out of your hands. Choose a server closer by, or wait until the evening rush is over.',
            'If it’s {}, the line is innocent. Look at the laptop, which may be too busy to draw the picture.',
          ],
          (i) =>
            runs(
              `Router:${i === 0 ? '2 41 3 90 58 2' : '2 2 3 2 2 2'}|Provider:${i < 2 ? '11 70 98 12 81 14' : '11 11 12 11 11 11'}|Meeting:${i < 3 ? '48 99 51 87 93 50' : '48 49 48 48 50 48'}`,
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'What the first unit leaves you with',
        `You now know the ground that everything else stands on. Packets share the lines, distance costs time, and the last meters are the weakest. Each helper reads one label, and nobody is in charge of it all.

One question has been waiting the whole time, though. All those labels say “to the shop’s machine”. But how do you write that down, and how does a router know which way it is? That's the next unit.`,
        formula('wait:distance|+|flow:size|+|queue:neighbors|=|how it feels'),
      ),
    ],
  ),
}
