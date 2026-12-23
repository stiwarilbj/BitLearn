import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  choose,
  code,
  compare,
  flip,
  labels,
  lanes,
  lengths,
  lesson,
  links,
  note,
  page,
  runs,
  sim,
  stack,
  steps,
  story,
  strip,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const networking = [
  lesson(
    [
      page(
        'The number in your phone',
        `A friend gets a new number. Do all the others know it right away? No. In their phones, there’s still the old one, until they ask again.

On the internet, it’s the same with [[DNS]]. A name like *example.com* leads to an [[IP address]]. Whoever has looked it up keeps the answer for a while. How long, the [[TTL]] tells them.`,
        note('In the resolver', 'example.com: 203.0.113.10|Valid for: 30 minutes|Asked: 10 minutes ago'),
      ),
      page(
        '“It takes 24 hours”',
        `You’ll often hear that a DNS change takes a day to *spread across the internet*. Is that true?

Nothing’s being spread. The old answers simply expire, one by one.`,
        python(
          `before = 5  # minutes, before you changed anything, try 24 * 60
now = 5  # the new, short time doesn't matter yet

# Everyone still goes by what they were told back then.
print("up to", round(max(before, now) / 60, 1), "hours")`,
          'Take the time you had before: `before = 24 * 60`.',
          'before = 5 ~> before = 24 * 60',
          'up to 24.0 hours',
        ),
      ),
    ],
    [
      page(
        'How to move without trouble',
        `You’re moving to a new server on Saturday. What do you do, and when?

Whoever changes the TTL only on Saturday is too late. The old, long one is still out there.`,
        story(
          'Thursday=Lower the TTL from one day to five minutes.|Friday=Wait. The old answers with the long TTL expire.|Saturday=Change the address. After five minutes, everyone knows it.|Sunday=Turn off the old server, and raise the TTL again.',
        ),
      ),
      page(
        'Why not always five minutes?',
        `Each question costs time. If the answer’s stored for only a short while, it has to be asked for more often. And if your DNS server is down for an hour, everyone will notice.

With a TTL of a day, hardly anyone would. So it’s a trade-off: *quick to change* against *quick to answer*. Get used to this one. It comes back with every kind of cache.`,
        bars('5 minutes|1 hour|1 day', [288, 24, 1], 'Questions per day from each resolver'),
      ),
    ],
    [],
    [
      'A DNS answer comes with an expiry time. Until then, others may keep using the old one. How much of it is already used up?',
      'The resolver asks again as soon as its answer has expired. When was it stored, and how long is it valid?',
    ],
    [
      'What counts is when the answer was fetched, not when you changed it.',
      'Before it expires, it isn’t asked again. Right after, it is.',
    ],
  ),
  lesson(
    [
      page(
        'Asking your way through',
        `*Where does Ms. Okafor live?* At the town hall, they say: *in Riverside, ask there.* In Riverside: *on Mill Road, ask there.* On Mill Road, someone knows the house.

Nobody knew the whole answer. But each one knew who to ask next. That’s how [[DNS]] works, and it’s why it can handle hundreds of millions of names.`,
        stack('. (the root)|org|wikipedia.org|en.wikipedia.org'),
      ),
      page(
        'Who does the walking?',
        `Your laptop asks only one server. That one does the rest and brings you the answer.

It’s called a [[resolver]]. Your internet provider runs one, and so do Google and Cloudflare.`,
        walk(
          'Root=“Who’s responsible for .org?” Ask over there.|.org=“Who’s responsible for wikipedia.org?” Ask over there.|wikipedia.org=“What’s the address of en.wikipedia.org?” Here it is.|Back=The resolver stores it and passes it on to you.',
          (i) =>
            lanes(
              'Resolver|Root|.org|Wikipedia',
              [
                '0>1 Where’s .org?',
                '0>1 Where’s .org?|0>2 And Wikipedia?',
                '0>1 Where’s .org?|0>2 And Wikipedia?|0>3 And en?',
                '0>1 Where’s .org?|0>2 And Wikipedia?|0>3 And en?|3>0 198.35.26.96',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Doesn’t the root collapse?',
        `Billions of devices, and only 13 names for root servers. How does that work?

A cache in the right place can take nearly all the load off a central server. Remember that for design questions.`,
        python(
          `remembered = 99.9  # percent, try 0
questions = 1_000_000  # each second

# Almost everyone knows by heart who takes care of .com.
print("at the root:", round(questions * (100 - remembered) / 100))`,
          'Let nobody remember it: `remembered = 0`.',
          'remembered = 99.9 ~> remembered = 0',
          'at the root: 1000000',
        ),
      ),
      page(
        '“What happens when you type in a URL?”',
        `It’s *the* classic. You’ve now got the first step. In an interview, begin with it, and mention the caches: the browser looks first, then the operating system, and only then the resolver.

Don’t tell everything at once. Give an overview, and then ask: *where should I go deeper?* It shows that you know the way, and that you can listen.`,
        steps('Browser cache|System cache|Resolver|Root|.com|example.com'),
      ),
    ],
    [],
    [
      'Nobody knows all the names. DNS works by asking one server, which points you to the next. A name is read from right to left. Who’s responsible for the last part?',
      'The laptop asks only once. Who does the running around for it, and in which order?',
    ],
    [
      'Each one knows only who to ask next.',
      'The resolver asks its way through, and the laptop only waits.',
    ],
    'It knows who’s responsible for .com.|They know who’s responsible for example.com.|They know the address.',
  ),
  lesson(
    [
      page(
        'Signs on the road',
        `At a crossing, there are three signs: *Germany*, *Berlin*, *Berlin-Mitte*. You want to go to Berlin-Mitte. All three are right. Of course you follow the most exact one.

A [[router]] does the same. It has a table with destinations, and often, several of them fit. The one that describes the goal most exactly wins.`,
        stack('Berlin-Mitte|Berlin|Germany|All other directions', 0),
      ),
      page(
        'What does the /24 mean?',
        `An [[IP address]] has four numbers with 8 bits each. The number after the slash says how many bits have to match.

The larger the number, the smaller the area. It takes some getting used to.`,
        choose('/8|/16|/24|/32', [
          'With {}, the **first** number has to match: 10.x.x.x. That’s 16 million addresses.',
          'With {}, the first **two** have to match: 10.1.x.x. That’s 65,536 addresses.',
          'With {}, the first **three** have to match: 10.1.2.x. That’s 256 addresses.',
          'With {}, **all four** have to match. It’s exactly one computer.',
        ]),
      ),
    ],
    [
      page(
        'The way out',
        `No sign fits? Then there’s one more: *all other directions*.

Your router at home knows hardly more than that. Whatever isn’t in the house goes to the provider.`,
        python(
          `default = "D"  # 0.0.0.0/0 fits everything, try None
known = {"10": "A"}
to = "8.8.8.8"

# Without it, a router knows nothing about the rest of the world.
print(known.get(to.split(".")[0]) or default or "no way there")`,
          'Take away the last sign: `default = None`.',
          'default = "D" ~> default = None',
          'no way there',
        ),
      ),
      page(
        'Nobody knows the whole way',
        `A packet to Australia passes through fifteen or twenty routers. Not one of them knows the whole way. Each only decides: *this exit is better than the others*.

You can watch it with *traceroute*. It shows each stop and how long it took. If a page is slow for you and quick for others, that’s a good place to start looking.`,
        code(
          '$ traceroute example.com\n 1  192.168.1.1     1 ms\n 2  10.20.0.1       9 ms\n 3  203.0.113.9    14 ms\n 4  …',
          [1],
          'The first stop is your own router',
        ),
      ),
    ],
    [],
    [
      'A router may know several routes that fit. The most specific one wins. So for each address, check first how many numbers match from the left.',
      'For exit C, the first three numbers have to be right. Which address starts exactly like that?',
    ],
    [
      'The longest match wins, no matter where it is in the list.',
      '/24 means: the first three numbers have to be the same.',
    ],
    'The first three numbers fit.|Only 10.1 fits.|Only the 10 fits.|No route fits, so it takes the way out.',
  ),
  lesson(
    [
      page(
        'One phone number, many callers',
        `A hotel has one phone number. Still, 50 guests can call at once. The switchboard knows who’s who by the *caller’s* number.

A web server is reached on [[port]] 443, always and by everyone. For each connection, it gets a [[socket]] of its own. What tells them apart is where the other end is.`,
        links('Client A: 50001|Client A: 50002|Client B: 50001', 'Server: 443', '0>0|1>0|2>0'),
      ),
      page(
        'The four numbers',
        `Every TCP connection is identified by four numbers.

If at least one of them is different, it’s a different connection. That’s the whole secret.`,
        labels(
          'row',
          'My address=Which computer am I?|My port=Which connection on my computer? Picked at random for each one.|Their address=Which server?|Their port=Which service there? For HTTPS, it’s always 443.',
        ),
      ),
    ],
    [
      page(
        'How many can there be?',
        `*A port number has 16 bits. So a server can have at most 65,535 connections, right?* It’s a trap, and a popular one.

Limits do exist, but somewhere else: memory, and the number of open files.`,
        python(
          `clients = 1  # try 1000
ports = 65535 - 1023  # that one client can use

# The server doesn't use up any new ports for this.
print("possible conversations with one door:", clients * ports)`,
          'Bring `1000` clients.',
          'clients = 1 ~> clients = 1000',
          '64512000',
        ),
      ),
      page(
        '“Address already in use”',
        `You stop your server, start it again, and get this message. Why?

Either the old one is still running. Or it’s closed, but the system keeps the connection for another minute, in case a late packet turns up. It’s called *TIME_WAIT*. Most servers set the option *SO_REUSEADDR* for this reason. Nearly everyone has seen this message, and few can explain it.`,
        code(
          '$ ./server\nbind: Address already in use\n\n$ lsof -i :8080     # who’s got it?',
          [1],
          'In the terminal',
        ),
      ),
    ],
    [],
    [
      'A server has one address and one port, and still talks to thousands of clients. How does it tell them apart?',
      'The server’s side always stays the same. What on the client’s side may be different, so that it’s a new connection?',
    ],
    [
      'A connection is four numbers, two from each side.',
      'It’s enough if one of the four numbers is different.',
    ],
  ),
  lesson(
    [
      page(
        '“Can you hear me?”',
        `A bad phone line. *Can you hear me?* *Yes, I can. Can you hear me?* *Yes!* Only then do you start talking.

With one message fewer, one of the two wouldn’t know whether they can be heard. That’s why the [[handshake]] of [[TCP]] has three. It’s the shortest version that works.`,
        lanes('You|Friend', '0>1 Can you hear me?|1>0 Yes! And you me?|0>1 Yes!'),
      ),
      page(
        'The price of saying hello',
        `One [[round trip]] goes by before you can ask for anything. How long is it?

No fast connection helps against this. It’s distance, and light can only go so fast.`,
        lengths(
          'Same city:5|New York to London:75|New York to Sydney:200',
          'milliseconds',
          'The further away, the longer the first hello.',
        ),
      ),
    ],
    [
      page(
        'Why a random start?',
        `Why don’t they simply begin counting at 0?

You won’t be asked that in every interview. But it’s a nice example of how security hides in small things.`,
        python(
          `import random
random_start = True  # try False
number = random.randrange(1_000_000_000) if random_start else 1000

# A stranger who can't listen has to guess the number.
print("the stranger is in" if number == 1000 else "wrong number, out")`,
          'Always start at the same number: set `random_start` to `False`.',
          'random_start = True ~> random_start = False',
          'the stranger is in',
        ),
      ),
      page(
        'When someone never says “yes”',
        `The server answers, reserves some memory, and waits for the third message. What if it never comes?

If someone sends a hundred thousand first messages and never a third one, the server’s memory fills up. This attack is called *SYN flood*. The cure is clever: the server doesn’t store anything, and hides what it needs in its own start number instead. Those are *SYN cookies*.`,
        lanes('Attacker|Server', '0>1 SYN|1>0 SYN-ACK|1 Waits|0>1 SYN|1>0 SYN-ACK|1 Waits'),
      ),
    ],
    [],
    [
      'Before any data flows, both sides agree on where they’ll start counting. That’s the three-way handshake. Who begins, and who answers?',
      'The answer says which number comes next. If 7 has arrived, what are you waiting for?',
    ],
    [
      'It takes three messages until both know that the other one can hear them.',
      'The answer always names the next number that’s expected.',
    ],
    'It knocks and says where it begins.|It confirms, and names its own start.|It confirms the server’s start.|Now it’s about the content.',
  ),
  lesson(
    [
      page(
        'A novel in installments',
        `Chapters of a novel arrive by mail. Chapters 1 and 2 are here, and so are 4 and 5. Do you read on? No, you wait for 3. Otherwise, you’d find out who did it before you knew who was dead.

[[TCP]] is just as strict. It gives the program the bytes *in order* and without gaps. Anything that arrives early waits in a buffer.`,
        strip('1|2|–|4|5', [0, 1], 'read|read|missing|waiting|waiting'),
      ),
      page(
        'How does the sender notice?',
        `Nobody tells it that something's missing. But every answer names the next packet that's still needed. If the same answer comes several times, there must be a gap. Tap a blue line to lose that packet.

If a packet from the middle is lost, the ones behind it still trigger answers, and the sender finds out quickly. But if the last one is lost, nothing comes after it. Then all it can do is wait until time's up.`,
        sim(
          'tcp',
          { delay: 5, window: 6 },
          'Lose the one packet that costs the most time. It takes 55 ticks or more.',
          'lost=1 time>=55',
        ),
      ),
    ],
    [
      page(
        'One lost, all wait',
        `You load ten pictures over one connection. A packet from the first one is lost.

That’s called *head-of-line blocking*. It’s the main reason why HTTP/3 does without TCP.`,
        compare(
          'With TCP=All ten pictures wait, even the nine that **are complete**.',
          'With HTTP/3=Only the first picture waits. The other nine **are displayed**.',
          strip('lost|waits|waits|waits', [0]),
          strip('lost|done|done|done', [1, 2, 3]),
        ),
      ),
      page(
        'TCP has no messages',
        `This one catches many people: you send *hello* and *world*, and at the other end, *hellowo* arrives, and then *rld*.

TCP knows only bytes, and not where your message ends. You have to mark that yourself, for example with a line break or by sending the length first. If you’ve ever written a chat program that worked at home and went crazy on the internet, that was probably it.`,
        lanes('Sender|Receiver', '0>1 hello|0>1 world|1 Reads: hellowo|1 Reads: rld'),
      ),
    ],
    [],
    [
      'TCP hands over data in order. If a piece is missing, everything after it has to wait. How far does it go without a gap?',
      'The program gets everything before the gap. For 6 to be the first gap, what has to be there already?',
    ],
    [
      'What has arrived isn’t necessarily readable. Everything before it has to be there, too.',
      'The gap closes, and suddenly everything behind it is free.',
    ],
    'It’s there, and nothing’s missing before it.|Everything is still in order.|This is the gap.|It’s waiting for 3.|This one, too.|And this one.',
  ),
  lesson(
    [
      page(
        'The weather report',
        `You missed yesterday’s weather report. Would you like to have it again? No, thanks. You want today’s.

There’s data that you need complete, like a bank transfer. And there’s data that expires, like a position in a game, or a syllable on the phone. For the second kind, there’s [[UDP]]. It sends, and doesn’t look back.`,
        versus('TCP: Complete; In order; Waits', 'UDP: Maybe not all; Maybe mixed up; Never waits'),
      ),
      page(
        'What does a phone call do?',
        `50 packets per second, and one of them is lost.

You’ve probably never noticed. With a delay of a second, though, you’d keep interrupting each other.`,
        flip(
          'Wait for it=It’s sent again. The call **stops** for a moment, and is behind from then on.',
          'Skip it=20 ms are missing. The program fills the gap **with something similar**.',
          strip('a|b|wait|wait|c|d', [2, 3]),
          strip('a|b|~|d|e|f', [2]),
        ),
      ),
    ],
    [
      page(
        'Is UDP faster?',
        `Many people say yes, and that’s not quite right.

A good way to put it: *UDP doesn’t make you wait for things you no longer need*.`,
        python(
          `lost = 2  # packets, try 0
trip = 50  # ms, the same for both

# TCP sends a lost one again, and that takes another round trip.
print("UDP:", trip, "ms, TCP:", trip + lost * 2 * trip, "ms")`,
          'Lose none of them: `lost = 0`.',
          'lost = 2 ~> lost = 0',
          'UDP: 50 ms, TCP: 50 ms',
        ),
      ),
      page(
        'You build the rest yourself',
        `If you take UDP, everything that TCP did is up to you: numbering, repeating, slowing down when the line is full. That’s a lot of work, and easy to get wrong.

That’s why there’s *QUIC*, the basis of HTTP/3. It’s built on UDP and brings most of it along, only smarter. In an interview, *I’d use QUIC* is a better answer than *I’d build something on UDP*.`,
        stack('Your app|QUIC|UDP|IP', 1),
      ),
    ],
    [],
    [
      'In a game, a position from two seconds ago is worthless. Would you want to wait until it’s been sent again?',
      'The packets don’t arrive in order. Which of those that have arrived is the newest?',
    ],
    [
      'If only the latest counts, waiting for old data makes things worse.',
      'Whoever’s late is ignored. Nobody moves backward.',
    ],
  ),
  lesson(
    [
      page(
        'The wide highway',
        `A highway with ten lanes takes more cars than one with two. But your trip to the next city takes just as long. More lanes don’t make you faster.

Lanes are [[bandwidth]], and the duration of the trip is [[latency]]. When someone says *we have a fast connection*, ask which one they mean.`,
        versus(
          'Bandwidth: How much per second?; Can be bought',
          'Latency: How long until it’s there?; Limited by light',
        ),
      ),
      page(
        'Add up the trips',
        `Before a single byte of the page is there, a lot’s been going back and forth.

Four trips of 60 ms each, and not one of them was the content.`,
        walk(
          'DNS=Where’s the server? **1 trip**|TCP=Can you hear me? **1 trip**|TLS=Let’s agree on a key. **1 trip**, with version 1.3.|HTTP=The page, please. **1 trip**, and here it comes.',
          (i) => runs('Trips:' + ['dns - - -', 'dns tcp - -', 'dns tcp tls -', 'dns tcp tls http'][i]),
        ),
      ),
    ],
    [
      page(
        'Which one helps?',
        `A small page for someone in Australia, with the server in Frankfurt. Each trip takes 10 ticks, and the sender starts with a single packet, because it doesn't know the line yet. It takes 85 ticks until all 12 have arrived.

Nearly all of this is waiting for answers. The line itself is almost empty, so more bandwidth wouldn't change a thing. If you move the content closer, every trip gets shorter at once. If you know the difference, you'll save your company a lot of money in a single meeting.`,
        sim(
          'tcp',
          { delay: 10, window: 1 },
          'Leave the window alone. Get the page there in under 30 ticks.',
          'time<30 window<=13',
        ),
      ),
      page(
        'How to think in numbers',
        `Do the sum before you suggest something. The file is 5 MB, the line does 100 megabits per second, and one round trip takes 100 ms.

5 MB are 40 megabits, so that’s 0.4 seconds, plus 0.4 for four trips. Both matter here. With 5 KB, only the trips would be left. With 5 GB, only the bandwidth. This quick calculation is worth more than any guess.`,
        bars('5 KB: data|5 KB: trips|5 MB: data|5 MB: trips', [0.4, 400, 400, 400], 'Milliseconds'),
      ),
    ],
    [
      page(
        'Networks in one minute',
        `You can now tell the first half of *what happens when I type in a URL?*

The connection’s there. In the next unit, somebody finally says something: HTTP.`,
        tiles(
          'DNS=From a name to an address. With an **expiry time**.|TCP=Everything arrives, **in order**. Or you’re told.|UDP=Quick to forget. For whatever **expires**.|Small page, slow anyway?=Count the **round trips**.',
        ),
      ),
    ],
    [
      'The answer’s tiny, and the line is wide. So the time doesn’t go into the data. How often does something travel back and forth?',
      'What’s left out if the connection is already there? Only the request itself should remain.',
    ],
    [
      'With small answers, you pay for the trips and not for the data.',
      'The cheapest round trip is the one you don’t make.',
    ],
  ),
]
