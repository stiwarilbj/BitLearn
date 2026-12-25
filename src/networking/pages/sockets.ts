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
  topo,
  columns,
  table,
  talk,
  runs,
  code,
  lanes,
  strip,
  waffle,
  lengths,
  formula,
} from '../../read/model.ts'

export default {
  1369: lesson(
    [
      page(
        'A server in eight lines',
        `The word “server” makes people think of a cold room full of blinking lights. In fact, it's any program that waits for somebody to call. Here's a complete one, and it would run on your laptop.

The first line asks the operating system for a [[socket]]. That's a hole in the wall: on one side, there's your program, and on the other side, there's the whole network. How packets, receipts and addresses work behind the wall is none of the program's business.`,
        code(
          `server = socket.socket()
server.bind(('', 8000))
server.listen()
while True:
  guest, _ = server.accept()
  text = guest.recv(4096)
  guest.sendall(answer(text))
  guest.close()`,
          [4],
          'A web server only differs in what answer() does',
        ),
      ),
      page(
        'What each call really asks for',
        `Every one of these calls is a request to the operating system. In plain words, they'd sound like this. Two of them can put your program to sleep.`,
        parts(
          'row',
          'bind=“From now on, everything for port 8000 belongs to me.” If another program was faster, you get an error.|listen=“I’m open. Say hello to anyone who knocks.” From this moment, strangers can connect.|accept=“Send in the next one.” If nobody is there, the program sleeps right here, and that costs nothing.|recv=“What did they say?” Again, it sleeps until something arrives.|close=“We’re done here.” The guest hears about it as well.',
        ),
      ),
    ],
    [
      page(
        'Why it feels like a file',
        `The people who brought networking to Unix at Berkeley in 1983 made a clever choice. A connection should behave as much like a file as possible: open it, read from it, write to it, close it. Every programmer already knew how to do that.

More than forty years later, phones, game consoles and cloud servers still use the same handful of calls. Hardly any other interface has lasted that long. The one thing a file never does is take 200 milliseconds to answer, or hang up in the middle of a word.`,
        table(
          'With a file,With a connection/open,connect/read,recv/write,send/close,close/never hangs up,may hang up at any time',
        ),
      ),
      page(
        'Three ways to knock on a door',
        `When you try to connect, the operating system on the other side reacts long before the program does. Pick how far the server has gotten.`,
        choose(
          'nothing is running|the program listens|the program is busy',
          [
            'If {}, the answer comes at once: connection refused. That’s good news in a way. The computer is there and only the program is missing.',
            'If {}, the system greets the guest by itself and puts them in line. The program picks them up a moment later.',
            'If {}, guests still get a friendly hello and wait in line. It looks like a server that’s there but won’t talk.',
          ],
          (i) =>
            lanes(
              'Guest|System|Program',
              [
                '0>1 hello?|1>0 nobody here',
                '0>1 hello?|1>0 welcome|1>2 here’s one|2>0 what can I do?',
                '0>1 hello?|1>0 welcome|1 waits in line',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Two sockets, not one',
        `One detail confuses nearly everybody at first. The server has a socket for the door, and it never talks through that one. Each time accept lets somebody in, it gets a fresh socket, just for this guest. A server with 500 guests has 501 of them.

Does that need 500 ports? No, all of them share port 8000. The system tells the guests apart by *their* address and port. So the four numbers together name a connection: from where, from which port, to where, to which port.`,
        cheat(
          'When a connection fails',
          'Refused: The computer is there, the program isn’t|No answer at all: Wrong address, or a firewall stays silent|Address in use: Another program has the port|Connected, then silence: The program is busy or stuck|Only works locally: It listens on 127.0.0.1 only',
        ),
      ),
    ],
  ),
  1370: lesson(
    [
      page(
        'Two words in, one and a half out',
        `You send HELLO, and right after it BUY 2. On the other side, a program reads twice. It gets HELLOBU, and then Y 2. What went wrong?

Nothing did. TCP promises that all letters arrive, in the right order, exactly once. It never promised to remember where you paused. What you send is poured into a stream, and it's cut wherever the network finds it handy.`,
        talk('Ana: HELLO|Ana: BUY 2|Ben: I got HELLOBU|Ben: And now Y 2. What’s a Y 2?'),
      ),
      page(
        'Letters or tap water?',
        `Most people have the wrong picture in mind when they first use a connection, and it's a very natural one. Turn it over.`,
        flip(
          'What you picture=Each send is an envelope. It arrives as one piece, or it doesn’t arrive.',
          'What it is=Each send is a glass of water poured into a pipe. At the other end, someone holds a glass under the tap.',
          strip('HELLO|BUY 2|BYE', [], 'one|two|three'),
          strip('HELLOBU|Y 2B|YE', [0, 1, 2], 'one|two|three'),
        ),
      ),
    ],
    [
      page(
        'It worked on my machine',
        `This mistake is famous because it hides so well. While you're testing, both programs run on your laptop, the messages are short, and each one arrives in a single piece. Every time. You're sure that it works.

Then a customer sends a longer order from a train. The message gets cut, your program takes the first half for the whole thing, and there's an error that nobody can repeat. A program that relies on luck has no bug you can see. It has one that waits.`,
        table(
          'Where,Message,Arrives in/On your laptop,40 letters,one piece/In the office,40 letters,nearly always one/On a train,4000 letters,three or more/Two sent quickly,40 letters each,one for both',
        ),
      ),
      page(
        'How to mark an end',
        `If the stream doesn't know where a message ends, you have to write it in. There are three classic ways, and you've used all of them today.`,
        choose(
          'A line break|The length first|Hanging up',
          [
            '{} ends each message. It’s easy to read and easy to type, but the message itself may not contain one. Chat protocols and mail work like this.',
            '{}, then the message. The content can be anything, even a picture. Databases do it this way, and HTTP does with Content-Length.',
            '{} means that the message is over. Simple, but you need a new connection for each one, and you can’t tell an end from a crash.',
          ],
          (i) =>
            strip(
              ['HELLO|↵|BUY 2|↵', '5|HELLO|5|BUY 2', 'HELLO|hang up|BUY 2|hang up'][i],
              [
                [1, 3],
                [0, 2],
                [1, 3],
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Don’t believe the length',
        `Suppose a message begins with “I'm 4,000,000,000 bytes long”. A trusting program reserves four gigabytes of memory and waits. A second stranger does the same, and your server is gone. No password was guessed, and nothing was broken into.

So each number from the outside gets a limit before you use it. The same goes for time: somebody who sends one letter per minute keeps your program busy all day.`,
        cheat(
          'Reading from a stream',
          'Collect: Keep what you got, add the next piece|Look for the end: By a mark or by the length|Keep the rest: It belongs to the next message|Set a limit: How long may a message be?|Set a clock: How long may it take?',
        ),
      ),
    ],
  ),
  1371: lesson(
    [
      page(
        'The question of 1999',
        `In 1999, the programmer Dan Kegel wrote an essay with a simple question: why can't one computer serve ten thousand people at once? The hardware was fast enough, and one big download site had already done it. The programs were what couldn't keep up. The problem became famous under the name C10K.

It has long been solved. In 2012, WhatsApp reported more than two million open connections on a single server. The trick wasn't a faster computer. It was a different way to wait.`,
        lengths(
          'The question of 1999:10000|One WhatsApp server in 2012:2000000',
          '',
          'Open connections on one machine',
        ),
      ),
      page(
        'Three ways to run a restaurant',
        `Three guests come in at the same time. They read the menu for ages, order in one second, and eat for an hour. How do you serve them?`,
        choose(
          'One after the other|A waiter for each|One who looks around',
          [
            '{}: the waiter stands next to Ana until everything’s paid. Ben and Cleo starve, although hardly anything is going on.',
            '{}: everybody is happy. But with ten thousand guests, you pay ten thousand people who mostly watch others read.',
            '{}: the waiter walks to whoever waves. Each visit takes a second, and in between, there’s time for everybody else.',
          ],
          (i) =>
            runs(
              [
                'Waiter:A A A A A A B B|Ben:- - - - - - B B|Cleo:- - - - - - - -',
                'Waiter 1:A - - A - - - A|Waiter 2:- B - - B - - -|Waiter 3:- - C - - - C -',
                'Waiter:A B C A B - C A|Ben:- B - - B - - -|Cleo:- - C - - - C -',
              ][i],
              [],
              true,
            ),
        ),
      ),
    ],
    [
      page(
        'Who’s waving?',
        `So your program has 10,000 open sockets. How does it find the three with something new? The old way was to ask each of them, over and over: “Anything? Anything? Anything?” With ten thousand, asking takes longer than the work itself.

Since 2002, Linux has had something better, called epoll. The program hands over its list once, goes to sleep, and is woken with a note: “Numbers 17, 204 and 9,031.” Now the effort depends on how many people *want* something, not on how many are there. A program built around this is called an [[event loop]].`,
        waffle('Silent right now:97|Want something:3'),
      ),
      page(
        'What does a silent guest cost?',
        `Each extra waiter needs a place to stand. In a computer, that's memory, about one megabyte for each. Change the number of open connections.`,
        dial(
          'Connections',
          '100|1000|10000|100000',
          (n) =>
            `With {} connections, a waiter for each needs about ${n >= 1000 ? n / 1000 + ' GB' : n + ' MB'}. A single one who looks around gets by with ${n >= 100000 ? '1.2 GB' : n >= 10000 ? '140 MB' : n >= 1000 ? '32 MB' : '21 MB'}. ${n >= 10000 ? 'Here, one of the two is no longer possible on a normal machine.' : 'At this size, either one is fine. Take the one that’s easier to read.'}`,
          (n) =>
            columns(
              `One each:${n}|One for all:${n >= 100000 ? 1200 : n >= 10000 ? 140 : n >= 1000 ? 32 : 21}`,
              ' MB',
            ),
        ),
      ),
    ],
    [
      page(
        'The one rule: never stand still',
        `One waiter for everybody has a weak spot. If somebody asks for a dish that takes three minutes, and the waiter goes and cooks it, nobody else gets served. Programs with an event loop freeze in just this way: one long calculation, and ten thousand people wait.

So long work goes to the kitchen, which means to a helper thread or another machine. The loop only takes orders and carries plates. Node.js, nginx and Redis all run on this idea, and the most common mistake with them is cooking at the table.`,
        compare(
          'Fine at the table=Reading a request, looking something up in memory, passing on an answer',
          'Off to the kitchen=Shrinking a photo, sorting a million lines, checking a password, which is slow on purpose',
        ),
      ),
    ],
  ),
  1372: lesson(
    [
      page(
        'The outage after the outage',
        `A server fails for eight seconds. Someone restarts it, it's fine again, and two seconds later it's on the ground once more. The second time, nothing was wrong with it. Its own guests ran it over.

While it was away, every app noticed “no answer” and did what seemed sensible: it tried again. And again, once a second, two hundred phones in step. When the door opened, all of them stood there at the same moment. This is called a [[thundering herd]].`,
        columns(
          'Normal:30|Gone:0|Back:200|Gone again:0|Back again:200',
          '',
          'Requests in the busiest second',
        ),
      ),
      page(
        'Ask less and less often',
        `The first step is to be patient, and to get more patient each time. Double the pause after every failure, up to a limit. Turn to see how polite the phone gets.`,
        dial(
          'Attempt',
          '1|2|3|4|5|6',
          (n) =>
            `After failure number {}, it waits ${0.5 * 2 ** (n - 1)} seconds. ${n < 3 ? 'If it was only a hiccup, nobody notices a thing.' : n < 5 ? 'By now, it’s clear that this is something bigger.' : 'A server that has been away this long doesn’t need to be asked every second.'}`,
          () => columns('1:0.5|2:1|3:2|4:4|5:8|6:16', ' s', 'Pause after each failure'),
        ),
      ),
    ],
    [
      page(
        'Why a dice roll helps',
        `Doubling the pause isn't enough. If two hundred phones fail at the same moment and all wait exactly 4 seconds, they'll meet again in 4 seconds. They got more patient, but they're still marching in step.

So each one rolls the dice: “somewhere between 0 and 4 seconds”. This bit of chance is called [[random jitter]]. Amazon measured it in 2015 with a hundred clients that got in each other's way. With dice, they needed less than half as many calls. Here's what happens in the simulator of this lesson.`,
        table(
          'Rule,Requests,Everybody served/At once,23000,after 37 seconds/Every second,8900,not within a minute/Doubling,1600,not within a minute/Doubling with dice,1300,after 26 seconds',
        ),
      ),
      page(
        'Is it worth another try?',
        `Some failures go away by themselves, and others never will. Open each one before you write a loop around it.`,
        parts(
          'grid',
          'No answer=Try again, with a pause. But the request may have arrived, and only the answer got lost.|503 Busy=Try again later. If the answer says how long, stick to it.|429 Too many=You are the problem. Slow down for good, not just once.|400 Wrong=Never. The same question gets the same no, a thousand times over.|Paying=Only with a number that makes the second attempt harmless. Otherwise, somebody pays twice.',
        ),
      ),
    ],
    [
      page(
        'Tries multiply',
        `An app asks a server, which asks a second server, which asks a database. Each of them is well-behaved and tries three times. Now the database gets slow. How often does it get asked?

Three times three times three. One tap on a phone turns into 27 knocks on the door of the machine that was struggling already. So only one level should try again, best of all the outermost. And many teams set a budget: at most one request in ten may be a repetition. If it's more, something is badly wrong, and trying harder won't help.`,
        formula('3:app|×|3:server|×|3:second server|=|27:knocks at the database'),
      ),
    ],
  ),
  1373: lesson(
    [
      page(
        'The system that called itself NUXI',
        `There's a story from the 1970s that old Unix hands like to tell. They'd moved the system to a new computer, switched it on, and instead of UNIX, it greeted them with NUXI. Not one letter was missing. Each pair had been swapped.

The old computer and the new one put the two halves of a number into memory in a different order. As long as a computer only talks to itself, nobody notices. It turns into trouble when bytes move from one machine to another.`,
        runs('Written:U N I X|Read:N U X I', [], true),
      ),
      page(
        'One number, two readings',
        `A number up to four billion takes four bytes. Pick one, and see what's left of it if the other side reads the bytes from the wrong end.`,
        dial(
          'Number',
          '1|2|256|300|65536',
          (n) => {
            const b = [n & 255, (n >> 8) & 255, (n >> 16) & 255, 0],
              wrong = b.reduce((s, x) => s * 256 + x, 0)
            return `Ana sends {}, small end first. Ben reads the same four bytes, big end first, and gets ${wrong.toLocaleString('en-US')}.`
          },
          (n) =>
            strip(
              [n & 255, (n >> 8) & 255, (n >> 16) & 255, 0].join('|'),
              [],
              'byte 1|byte 2|byte 3|byte 4',
            ),
        ),
      ),
    ],
    [
      page(
        'A quarrel about eggs',
        `In *Gulliver's Travels*, two peoples go to war over the question of which end of an egg to crack. In 1980, Danny Cohen was tired of the same kind of war among engineers. The paper “On Holy Wars and a Plea for Peace” named the two sides after the book: big-endians and little-endians. The names stuck.

The point was that neither is better. You only have to agree. The Internet picked the big end first, and this has been called [[network byte order]] ever since. Nearly all processors, in phones and laptops alike, do it the other way around. So each of them translates, billions of times a day.`,
        table(
          'The number 300,Byte 1,Byte 2,Byte 3,Byte 4/Big end first (network),zero,zero,1,44/Small end first (your laptop),44,1,zero,zero',
        ),
      ),
      page(
        'What else two computers see differently',
        `The order of bytes is only the best-known trap. Whenever two programs exchange raw bytes, they have to agree on these as well.`,
        parts(
          'grid',
          'Size=Is a number 4 bytes long, or 8? If one side writes 8 and the other one reads 4, everything after it is off.|Sign=The byte 200 is either 200 or −56. It depends on whether negative numbers are allowed.|Text=An é is one byte in old files and two in UTF-8. Now the length is wrong, too.|Time=Seconds or milliseconds since 1970? Mix them up, and you land in the year 58,000.|Gaps=Some languages leave empty bytes between two fields, so that reading is faster.',
        ),
      ),
    ],
    [
      page(
        'Or simply write it out',
        `There's an elegant way around all this. Write the number as text: the digits 3, 0, 0. There's no question about the order, any language can read it, and you can check it with your own eyes. That's why so many programs talk JSON.

It costs space and time. For a page with a few prices, that's no issue. If you're sending a million measurements per second, it is, and then people use formats like Protocol Buffers. They save the bytes *and* settle all the questions from the last page in one file that both sides share.`,
        lengths(
          'The price as JSON text:14|The price as a plain number:4',
          ' bytes',
          'The same price, sent in two ways',
        ),
      ),
    ],
  ),
  1374: lesson(
    [
      page(
        'Looking for somebody you’ve never met',
        `You bring a laptop to a house you've never been to, and it finds the printer. Nobody told it a name or an address. It didn't ask a server either. How does that work?

It asks into the room. Your laptop sends one question to a special address, 224.0.0.251, and every device that offers something listens there. The printer hears it and introduces itself. An address like this, which belongs to a group and not to a machine, is called a [[multicast]] address.`,
        talk(
          'Laptop: Can anybody here print?|Printer: I can! I’m printer.local at 192.168.1.17, port 631.|Laptop: Nice to meet you.',
        ),
      ),
      page(
        'Three ways to address a room',
        `You can speak to one person, to everybody, or to those who care. Networks have an address for each of them.`,
        choose(
          'One|Everybody|A group',
          [
            '{}: only the printer gets the packet. Perfect, but you have to know its address already.',
            '{}: every device has to open the packet and check if it’s meant. With 500 devices, that’s a lot of waking up for nothing.',
            '{}: only those who signed up get it. The lamp sleeps on, and the printer answers.',
          ],
          (i) =>
            topo(
              `laptop Laptop:0:1*|switch ·:1:1|lamp Lamp:2:0${i === 1 ? '*' : ''}|tv TV:2:1${i === 1 ? '*' : ''}|printer Printer:2:2*`,
              [
                'Laptop>·|·-Lamp|·-TV|·>Printer',
                'Laptop>·|·>Lamp|·>TV|·>Printer',
                'Laptop>·|·-Lamp|·-TV|·>Printer',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why the TV has disappeared',
        `You follow a good piece of advice and put all your smart devices into a network of their own. Now a hacked lamp can't look at your photos. But suddenly, the phone can't find the TV anymore, although both are online and only three meters apart.

The question to the group never leaves its own network. No router passes it on, because otherwise, everyone on the Internet could ask for your printer. If you want both, you need a helper in the router that repeats such questions on the other side. Many routers have a switch for it, and it's usually called “mDNS repeater”.`,
        topo(
          'phone Phone:0:0*|router Router:1:0|tv TV:2:0|laptop Laptop:0:1|lamp Lamp:2:1',
          'Phone>Router:TV?|Router-TVx|Laptop-Router|Router-Lamp',
        ),
      ),
      page(
        'From joining to leaving',
        `Good manners count in a room where everybody can hear each other. Follow the printer through its day, from the power button to the last goodbye.`,
        walk(
          'Join=The printer is switched on. It tells the network that it wants to hear questions for the group.|Introduce=It says its name once without being asked. “I’m printer.local, and I can print.”|Answer=Somebody asks. It answers the whole group, so others don’t need to ask the same thing.|Remember=Everyone keeps the answer for about two minutes. The room stays quiet that long.|Say goodbye=When it’s switched off, it says so. If you pull the plug, it stays in the lists for a while, like a ghost.',
          (i) =>
            lanes(
              'Laptop|Group|Printer',
              [
                '2>1 I’m listening',
                '2>1 I’m printer.local',
                '0>1 who can print?',
                '2>1 me, at .17',
                '2>1 goodbye',
              ]
                .slice(0, i + 1)
                .join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'When the room gets too big',
        `Asking into the room is wonderful with thirty devices. In a data center with thousands of programs that start and stop every minute, nobody can shout anymore. There, somebody keeps a list. Each program signs up when it starts and says every few seconds that it's still alive. If it goes quiet, it's crossed out.

And one more thought before you rely on it: anybody in the room can answer. A stranger's laptop can claim to be the printer, and your document goes there. For anything that matters, finding someone isn't enough. They also have to prove who they are.`,
        cheat(
          'How to find somebody',
          'At home: Ask the group|In an office: The group per floor, and DNS for the rest|In a data center: A list with signs of life|Doesn’t show up: Often it’s in another network|Before you trust it: Check a certificate',
        ),
      ),
    ],
  ),
  1375: lesson(
    [
      page(
        'One doorman for many rooms',
        `Your shop has outgrown its server, so you buy three more. But your guests know just one address. Something has to stand in front and share them out. It's called a [[load balancer]], and to your guests, it looks like the shop itself.

Couldn't the name simply lead to four addresses? It can, and small sites do that. But phones remember an address for minutes or hours. If one of the four dies, a quarter of your guests keep running against a locked door. A doorman notices.`,
        topo(
          'phone Guests:0:1*|balancer Doorman:1:1*|server A:2:0|server B:2:1|server C:2:2',
          'Guests>Doorman|Doorman>A|Doorman>B|Doorman>C',
        ),
      ),
      page(
        'Who’s next?',
        `There are three common rules for sharing out guests. Each is the right one somewhere. Here, server B is much slower than the others.`,
        choose(
          'In turn|Least busy|Same one per guest',
          [
            '{}: A, B, C, D, and from the start. Simple and fair, if all servers are equal and all guests want about the same.',
            '{}: whoever has the fewest guests gets the next one. The slow one is automatically given less.',
            '{}: calculated from the address of the guest. Handy if the server remembers something about them, but the loads get uneven.',
          ],
          (i) =>
            columns(
              ['A:150|B:150|C:150|D:150', 'A:210|B:42|C:181|D:167', 'A:124|B:132|C:128|D:216'][i],
              '',
              'Guests per server',
            ),
        ),
      ),
    ],
    [
      page(
        'The server that was too good',
        `A strange thing happens at a company one night: a third of all requests fail, yet every server is running. One of them has lost its database. It can't do anything anymore, so it answers each guest within a millisecond: “Error.”

And the doorman? It looks for the least busy server. Who's always free? The one that's done in a millisecond. So it sends more and more guests there. In our simulator, the one broken server out of four ends up with 39% of everybody. People call this a black hole.`,
        waffle('Served well:61|Sent to the broken one:39'),
      ),
      page(
        'Are you well?',
        `That's why a doorman asks its servers regularly how they are. The trick is to react quickly, but not to every cough.`,
        walk(
          'All is well=Every five seconds, there’s a small question to each server: “Can you reach your database?”|One miss=B doesn’t answer. That can happen. The doorman makes a note and does nothing.|Three misses=Fifteen seconds without a sign of life. B gets no more guests. The others take over its share.|Back again=B answers twice in a row. It gets a few guests at first, because its memory is still empty.',
          (i) =>
            topo(
              `balancer Doorman:0:1*|server A:1:0|server B:1:1${i === 3 ? '*' : ''}|server C:1:2`,
              [
                'Doorman>A|Doorman>B|Doorman>C',
                'Doorman>A|Doorman-B~|Doorman>C',
                'Doorman>A|Doorman-Bx|Doorman>C',
                'Doorman>A|Doorman>B|Doorman>C',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What does the doorman read?',
        `Some load balancers only look at the envelope: address and port. They're incredibly fast and don't care what's inside. Others open the letter. They can send /pictures to one group and /pay to another, but they need a certificate and far more computing power.

And who takes over if the doorman falls over? A second one, which holds the same address and jumps in within seconds. You know this from the routers in unit 4. The big providers go further: the same address lives in a hundred cities at once, and BGP leads each guest to the nearest one.`,
        compare(
          'Reads the envelope=Layer 4. Millions of connections, any protocol, and no idea what it’s about',
          'Opens the letter=Layer 7. Knows paths and cookies, can retry, and costs more',
        ),
      ),
    ],
  ),
  1376: lesson(
    [
      page(
        'On your screen, everybody lives in the past',
        `You're defending a goal in an online game. The ball comes from the left, you jump, your hands are right on it, and the game says: goal. Is the game cheating?

What you see is old news. It left the server a moment ago, traveled to you, and was held back a little to keep the picture smooth. Then your jump had to travel back. If all this takes 120 milliseconds, and the ball runs at 5 meters per second, it's 60 centimeters away from where you saw it.`,
        formula('5 m/s:speed|×|0.12 s:age of the picture|=|0.6 m:past your hands'),
      ),
      page(
        'What happens to your shot',
        `Between your finger and the word “hit”, there's a small journey through everything you've learned in this unit. Walk through it.`,
        walk(
          'Click=Your computer shows the flash and plays the sound at once. That’s only for you. Nothing has been decided.|On its way=A packet leaves with the moment of your shot and the direction. It’s UDP, since a late packet is useless.|Going back in time=The server knows how old your picture was. It sets all players back to where you saw them.|Decision=On this old picture, it checks the shot. Then it jumps back to the present.|News=Everybody gets the result. Your friend falls over, maybe one step after reaching cover.',
          (i) =>
            lanes(
              'You|Server|Friend',
              [
                '0 click',
                '0>1 shot at moment 204',
                '1 back to 204',
                '1 it’s a hit',
                '1>2 you’re out|1>0 hit',
              ]
                .slice(0, i + 1)
                .join('|'),
            ),
        ),
      ),
    ],
    [
      page(
        'Move now, ask later',
        `If you press “left” and have to wait 80 milliseconds until your figure moves, it feels like walking in honey. So your computer doesn't wait. It moves you at once, tells the server, and assumes that everything's fine. Nearly always, that's true.

Sometimes, it isn't. Somebody blocked your way, and your computer didn't know yet. Then the server corrects you, and you jump back a bit. Players call it rubber-banding. It's not a mistake in the drawing. It's two versions of the truth being brought together.`,
        lanes(
          'You|Server',
          '0 one step left|0>1 I went left|1 there’s a wall|1>0 no, you’re here|0 snap back',
        ),
      ),
      page(
        'Fair for whom?',
        `Turning back time is a gift for the one who shoots. For the one who runs away, it looks quite different.`,
        flip(
          'You shoot=You aimed at what you saw, and it counts. Without this, you’d have to aim into the empty space ahead of everybody.',
          'You run=You’re already behind the wall. Then you’re out anyway, because on the other screen, you were still in the open.',
        ),
      ),
    ],
    [
      page(
        'Setting the limits',
        `There's no setting that's right for everybody. But there are honest compromises. The server goes back in time only up to a limit, for example 200 milliseconds. Anyone with a slower line has to aim ahead a little. The makers of Counter-Strike kept up to one second of the past in their game engine and left it to each server how much of it to use.

And the server updates its world more often. With 20 updates per second, the picture is nearly a tenth of a second older than with 128. It costs computing power, but no light has to go faster for it.`,
        cheat(
          'A fair game over a slow network',
          'Your own steps: Show them at once, correct them later|The others: Show them slightly late, but smoothly|Shots: The server decides, on your picture|Limit: Not more than a fifth of a second back|Lost packets: Don’t repeat, the next one is newer|Servers: Close to the players, because light doesn’t wait',
        ),
      ),
    ],
  ),
}
