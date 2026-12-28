import {
  branch,
  cheat,
  chips,
  choose,
  columns,
  compare,
  dial,
  flip,
  formula,
  labels,
  ladder,
  lengths,
  lesson,
  lines,
  loop,
  page,
  parts,
  ring,
  shifts,
  steps,
  story,
  table,
  tiles,
  topo,
  walk,
  waves,
} from '../../read/model.ts'
import { cluster, python } from '../../run/model.ts'

export const nobody = [
  lesson(
    [
      page(
        'The schoolyard has no loudspeaker',
        `In the first break, Mia hears that there’s no school on Friday. There’s no announcement. Mia tells two friends, and each of them tells two more. By the second break, everybody knows.

Nobody planned it. Nobody has a list of who’s been told. And if three of them are at home with a cold, it works all the same.`,
        branch('Mia{Tom{Lea;Ali};Zoe{Ben;Ida}}'),
      ),
      page(
        'What if one server told everyone?',
        `A thousand servers need to know that number 17 has been replaced. The simplest way: one of them sends 999 messages. That’s a lot of work for a single machine. And if it crashes after message 400, half of the servers will never hear about it.

So it’s fragile in just the place where it’s most needed: when something’s going wrong.`,
        columns('The announcer sends:999|All the others:0', ''),
      ),
    ],
    [
      page(
        'Do it like the schoolyard',
        `Every second, each server that knows the news picks a few others *by chance* and tells them. That’s called [[gossip]]. One becomes three, three become nine. After six rounds, there are hundreds.

The number of rounds hardly grows with the size of the group. Ten times as many servers need only two or three more.`,
        dial(
          'Servers',
          '10|100|*1000|10000|100000',
          (n) =>
            `With {} servers, and two friends each, everyone knows it after about **${({ 10: 4, 100: 7, 1000: 10, 10000: 13, 100000: 16 } as Record<number, number>)[n]} rounds**.`,
          (n) =>
            columns(
              `Rounds:${({ 10: 4, 100: 7, 1000: 10, 10000: 13, 100000: 16 } as Record<number, number>)[n]}|Messages from each one:${n < 100 ? 4 : 7}`,
              '',
            ),
        ),
      ),
      page(
        'Slow, quick, slow',
        `In the beginning, hardly anyone knows it, so it spreads slowly. In the middle, it explodes. And in the end, almost every call goes to someone who says, “I know, I know.” The last two or three servers take the longest.

That’s why nobody relies on gossip for something that everyone has to know *at the same moment*. It’s for things that everyone should know *soon*.`,
        lines('Know it:1 3 9 26 77 211 490 799 954 994 1000', 'round', 'servers'),
      ),
    ],
    [
      page(
        'Where it’s used',
        `In 1987, some people at Xerox had a list of names on hundreds of machines, and the copies kept drifting apart. They tried epidemics as a model, and it worked so well that we still do it this way. Cassandra uses gossip to learn who’s in the group. Consul does, too, and so does Bitcoin, for new payments.

If you mention it in an interview, name the price as well: messages come several times, and nobody ever knows if *everyone* has heard it.`,
        cheat(
          'Gossip',
          'What: Tell a few others, chosen by chance, each round|Rounds: About log(servers), plus a few for the last ones|Good for: Who’s here, who’s gone, small settings|Not for: One seat, one leader, one balance|Price: Repeats, and no moment when it’s “done”',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'Roll call',
        `A school trip, with thirty children. Every five minutes, the teacher calls out all thirty names. That works, but it’s loud. And if everybody had to check everybody else, it’d be thirty times thirty calls.

A group of servers has the same problem. Each one wants to know who’s still there. If each one calls all the others every second, a thousand servers send a million messages. A second.`,
        lengths(
          '10 servers:90|100 servers:9900|1,000 servers:999000',
          '',
          'Messages a second, if everyone calls everyone',
        ),
      ),
      page(
        'Hold hands with one',
        `Teachers know a trick: everybody gets a partner. Servers can do that as well, only that the partner changes every second. Each one picks *one* other server by chance and asks, “Are you there?”

So each one sends just one question a second, however large the group is. And still, everyone is asked about once a second, because there are as many questions as servers.`,
        ring(
          'A@4|B@12|C@20|D@28|E@36|F@44|G@52|H@60',
          '',
          'Each one asks just one other, and next time, a different one',
        ),
      ),
    ],
    [
      page(
        'No answer: whose fault is it?',
        `B doesn’t answer A. Is B dead? Or is it only the line between the two of them? A can’t tell. So it asks three others: “Could you try B for me?” If one of them gets an answer, B is alive, and only the line was bad.

That’s cheap, because it only happens when something’s wrong. And it removes most of the mistakes.`,
        flip(
          'A asks alone=No answer from B. It could be dead, or it could be the line.',
          'Three others help=D gets an answer. So B is alive, and only the line between A and B is broken.',
          topo('server A:0:0.5*|server B:3:0.5', 'A>Bx'),
          topo(
            'server A:0:0.5*|server C:1.5:0|server D:1.5:1|server B:3:0.5*',
            'A-C|A-D|C>Bx|D>B:here!*',
          ),
        ),
      ),
      page(
        'First suspect, then bury',
        `If nobody gets through, B still isn’t declared dead. It’s only *suspected*, and that’s passed on. The rumor also reaches B, if it’s still alive, and it calls out, “I’m here!” Only if nothing’s heard for a few seconds is it taken off the list.

All of this together is called SWIM, and it’s from 2002. The news travels along on the messages that are sent anyway, so it costs nothing extra.`,
        ladder(
          'A|C|B',
          '0>2x:4:16:there?|0>1:26:36:B is suspected|1>2:42:54:you’re suspected|2>1:58:70:I’m here!|1>0:76:88:B’s alive',
          '',
        ),
      ),
    ],
    [
      page(
        'Joining and leaving',
        `A new server only needs to know *one* address. It says hello there, gets the list, and gossip does the rest. Whoever leaves on purpose says goodbye, so nobody has to suspect anything.

And here’s the part that’s often forgotten: the lists are never quite the same everywhere. For a few seconds, some think that B’s still there. If two servers may never do the same thing, a list like this isn’t enough. You’ll need a majority for that.`,
        story(
          ':user: Join=Call any one of them. The rest hears about it.|:search: Check=One question a second, to someone chosen by chance.|:wait: Suspect=No answer, not even through helpers. Wait and pass it on.|:trash: Gone=Nothing for a few seconds. Everybody takes it off the list.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'When do you begin to worry?',
        `Your brother calls every evening at eight, almost to the minute. Today, it’s 8:20 and the phone’s silent. You’re worried. Your best friend calls “in the evening”, sometimes at six, sometimes at eleven. It’s 8:20, and you’re not worried at all.

It’s the same silence, but you know them. A server can learn that, too.`,
        lines('Brother:8 8 8 8 8 8|Friend:6 9 8 11 7 9', 'six evenings', 'o’clock'),
      ),
      page(
        'One number doesn’t fit all',
        `A fixed limit says: “Dead after 2 seconds.” In the same room, where the pulse comes like a clock, that’s far too patient. Over the ocean, where some messages are late, it’s sometimes too strict. Whatever you choose, it’s wrong for somebody.

And the lines change. In the evening, when the whole world’s watching movies, they’re different from the morning.`,
        table(
          'Line|Usually|Now and then\nSame room|1,000 ms|1,060 ms\nOver the ocean|1,000 ms|2,100 ms!!',
        ),
      ),
    ],
    [
      page(
        'Learn the rhythm',
        `So remember when the last hundred pulses came: how far apart are they on average, and how much do they vary? Then the question is no longer “how long has it been silent?”, but “how unusual would it be if the next one were still on its way?”

One in ten is nothing. One in a million makes you think. The number of zeros is your doubt, and it’s called [[phi]].`,
        choose(
          '1 in 10|1 in 1,000|1 in 100 million',
          [
            'If a pulse is this late {} times: phi is **1**. Just wait.',
            'If a pulse is this late {} times: phi is **3**. Send it no new work.',
            'If a pulse is this late {} times: phi is **8**. Treat it as dead.',
          ],
          (i) =>
            waves(
              [
                'Pulse:0101010001|You:1111111111',
                'Pulse:0101000000|You:1111110000',
                'Pulse:0100000000|You:1110000000',
              ][i],
              i ? [7, 8, 9] : [],
            ),
        ),
      ),
      page(
        'Measure it yourself',
        `The program below knows the last pulses of two servers. Both of them have now been silent for 1.6 seconds. How unusual is that?

Look at how it’s done: average, spread, and then “how many spreads too late?” That’s all there is to it. Real systems like Cassandra and Akka use a finer formula, but it’s the same idea.`,
        python(
          `from statistics import mean, stdev

silent = 1.6                       # seconds, try 1.05
pulses = {
    "same room": [1.00, 1.01, 0.99, 1.02, 0.98, 1.00],
    "over the ocean": [0.8, 1.4, 1.0, 1.7, 0.6, 1.1],
}
for name, gaps in pulses.items():
    usual, spread = mean(gaps), stdev(gaps)
    late = (silent - usual) / spread
    if late > 6:
        verdict = "dead"
    elif late > 3:
        verdict = "strange"
    else:
        verdict = "just late"
    print(f"{name}: {late:.1f} spreads late, {verdict}")`,
          'Look earlier, after 1.05 seconds. Set `silent` to `1.05`.',
          'silent = 1.6                       # seconds, try 1.05 ~> silent = 1.05',
          '/^same room: .*strange$/',
        ),
      ),
    ],
    [
      page(
        'Doubt has levels',
        `The nicest thing about it: “dead or alive” becomes a scale, and everyone can decide for themselves when to do something. Not sending it any new work is harmless, so do that early. Moving four terabytes of data to another machine is expensive, so only do that when you’re very sure.

One measurement, several thresholds. You’ll find this idea in many places once you’ve seen it.`,
        tiles(
          ':search: Doubt 1=Do nothing. That happens all the time.|:pause: Doubt 3=Don’t send it new questions for now.|:swap: Doubt 8=Choose another leader.|:truck: Doubt 12=Move its data. That takes hours.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'Two phone books',
        `Two copies of a phone book with a million names. Somewhere, one digit is different. How do you find it, if you’re in Rome and the other book is in Oslo?

Read everything out over the phone? That’s a million lines, for a single digit. And you’d have to do it again tomorrow, because by then, something else may be different.`,
        lengths('Read out everything:1000000|What’s really different:1', ' lines'),
      ),
      page(
        'Compare fingerprints first',
        `A hash turns a whole page into a short [[fingerprint]]. If one letter on the page changes, the fingerprint is a completely different one. So Rome and Oslo only have to compare fingerprints: “Page 1: 7f3a.” “Same here.”

That’s much less. But for a million rows, there are still thousands of pages, and all but one of them are the same.`,
        table('Page|Rome|Oslo\n1|7f3a|7f3a\n2|c041|c041\n3|9be2!!|15d8!!\n4|e660|e660'),
      ),
    ],
    [
      page(
        'Fingerprints of fingerprints',
        `Now do it again: put two fingerprints next to each other, and take the fingerprint of *that*. Then of two of those. In the end, there’s a single one at the top, for the entire book. That’s a [[merkle tree]].

Now you can begin at the top. If it’s the same, you’re done, after one comparison. If not, look at the two below. Only one of them is different, so you only go on there.`,
        walk(
          ':x: The top=Different! So somewhere below, there’s a mistake.|:check: Left half=The same. You’ve just checked half a million rows.|:x: Right half=Different. Go on here, and only here.|:check: And so on=Each time, half of what’s left is off the table.|:flag: The row=After twenty steps, you’ve got it.',
        ),
      ),
      page(
        'Twenty questions',
        `A million divided in half, twenty times, is one. So twenty steps are enough, with two fingerprints each. For a billion rows, it’s thirty.

That’s the same power of halving that makes a dictionary quick to use. Only that this time, both sides have never seen each other’s book.`,
        python(
          `from binascii import crc32
rows = 1024
a = [f"row {n}" for n in range(rows)]
b = list(a)
b[700] = "row 7OO"               # a typing mistake
top_first = False                # try True

asked = 0
def same(low, high):             # one question over the phone
    global asked
    asked += 1
    return crc32("".join(a[low:high]).encode()) == \\
           crc32("".join(b[low:high]).encode())

if top_first:
    low, high = 0, rows
    while high - low > 1:
        middle = (low + high) // 2
        low, high = (middle, high) if same(low, middle) else (low, middle)
else:
    low = next(n for n in range(rows) if not same(n, n + 1))
print("found row", low, "after", asked, "questions")`,
          'Begin with one half, and halve it again each time. Set `top_first` to `True`.',
          'top_first = False                # try True ~> top_first = True',
          'found row 700 after 10 questions',
        ),
      ),
    ],
    [
      page(
        'In the background, all night long',
        `Databases like Dynamo and Cassandra do this quietly while everybody’s asleep: two copies compare their trees and repair what’s different. It’s called [[anti-entropy]], because without it, things slowly drift apart by themselves.

You use the same trick every day. Git compares two folders that way, and so do programs that download large files in pieces from strangers: one fingerprint at the top is enough to trust all of them.`,
        parts(
          'row',
          ':database: Copies of a database=Compare the top once an hour. Usually, it’s the same.|:folder: Git=Same fingerprint, same folder. No need to look inside.|:box: Downloads in pieces=Each piece is checked against the tree, no matter who it’s from.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'The baker’s cousin',
        `You’re looking for someone who can repair an accordion. You don’t know anybody. But your neighbor knows a musician, the musician knows a shop, and the shop knows an old man two streets away.

Three calls, and nobody had a list of all the craftspeople in town. Everybody only knew a few others. That’s enough, *if* they’re the right ones.`,
        topo(
          'person You:0:0.5*|person Neighbor:1.4:0|person Musician:2.8:1|person Repair:4.2:0.5*',
          'You>Neighbor|Neighbor>Musician|Musician>Repair',
        ),
      ),
      page(
        'A file, and ten thousand computers',
        `Ten thousand computers share their files. Who has “Moonlight.mp3”? You could ask a central list, but whoever runs it is responsible for everything, and if it’s gone, everything’s gone. You could ask everyone, but that’s ten thousand questions for one song.

What we want: no center, a small phone book for each, and still only a few calls.`,
        compare(
          ':database: A central list=One question. But the list is a single point that everything depends on.',
          ':users: Ask everyone=No center. But ten thousand questions for a single song.',
        ),
      ),
    ],
    [
      page(
        'Put them all in a circle',
        `Hash each computer’s name to a number, and arrange them in a circle. Hash each file name as well. The next computer in the circle is responsible for it. You know this from consistent hashing.

Now each one only has to know its next neighbor. A question is passed on around the circle until it’s arrived. It always works, but it takes up to 9,999 calls.`,
        ring(
          'A@3|B@11|C@22|D@30|E@41|F@49|G@57',
          'song@27',
          'The song belongs to D, the next one in the circle',
        ),
      ),
      page(
        'Short steps and long jumps',
        `The trick is in *which* numbers are in your book: the one next to you, and those 2, 4, 8, 16 … places on. So you know your neighborhood well, and of the far side of the circle, only a few.

Each call takes the longest jump that doesn’t go too far. That’s at least half of the way that’s left. So with ten thousand computers, fourteen numbers and at most fourteen calls are enough.`,
        python(
          `computers = 1024
book = [1]                       # try [2 ** i for i in range(10)]

def call(start, goal):
    at, calls = start, 0
    while at != goal:
        left = (goal - at) % computers
        # The longest jump that doesn't go too far
        at = (at + max(b for b in book if b <= left)) % computers
        calls += 1
        if calls < 6:
            print("call", calls, "reaches", at)
    return calls

print("numbers in the book:", len(book))
print("calls:", call(0, 777))`,
          'Know the ones 1, 2, 4, 8 … places on. Set `book` to `[2 ** i for i in range(10)]`.',
          'book = [1]                       # try [2 ** i for i in range(10)] ~> book = [2 ** i for i in range(10)]',
          'calls: 4',
        ),
      ),
    ],
    [
      page(
        'Chord, Kademlia, and your downloads',
        `The version with the circle is called Chord, from 2001. BitTorrent uses a relative, Kademlia: with it, millions of computers find each other without a list anywhere. All of these are called a [[distributed hash table]].

Inside a data center, you hardly ever need it. A few hundred servers can all know each other, and one jump is quicker than ten. The trick’s for groups that are huge, and where people come and go as they like.`,
        table(
          'Where|Who knows whom|Calls\nData center, 300 servers|everyone, everyone|1\nInternet, millions|each one, about 20|up to 20\nInternet, one list|the list, everyone|1, until it’s gone!!',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'Count the birds',
        `A flock of birds on three trees. You want to know how many there are, so you count the first tree, then the second, then the third. Meanwhile, they’re flying back and forth. Some you count twice, and some not at all, because they were just in the air.

You’d need to stop time for a second. With birds, that’s hard, and with servers, too.`,
        topo(
          'tree Left:0:0.5|tree Middle:1.6:0*|tree Right:3.2:0.5',
          'Left>Middle:2|Middle>Right:3|Right>Left:1~',
        ),
      ),
      page(
        'Money that’s in the air',
        `Three branches of a bank, 300 coins together. At night, someone wants to check that nothing’s missing. Rome says 90, Oslo says 90, Cairo says 80. That’s 260! Where’s the rest?

Nobody stole anything. 40 coins had left Oslo and hadn’t arrived in Cairo yet. They weren’t in any of the branches. They were *on their way*, in a message.`,
        columns('Rome:90|Oslo:90|Cairo:80|In the air:40', ''),
      ),
    ],
    [
      page(
        'The photo may be crooked',
        `The three photos don’t have to be taken at the same moment. That’s not even possible, because the clocks aren’t the same. They only have to *fit together*: nothing may have arrived in one photo that hasn’t been sent yet in another one.

A picture like that is called a [[consistent cut]]. Maybe the world never looked exactly like that. But it could have, and no coin is counted twice.`,
        flip(
          'It fits=The coin was sent before the photo in Rome and arrived after the one in Oslo. So it was on its way.',
          'It doesn’t fit=In Oslo’s photo, the coin has arrived. In Rome’s photo, it hasn’t been sent yet.',
          shifts(
            'Rome:0-4 before;4-10? after|The coin:3-7* flies|Oslo:0-5 before;5-10? after',
            '',
            '',
            '',
            10,
          ),
          shifts(
            'Rome:0-3 before;3-10? after|The coin:4-7! flies|Oslo:0-8 before;8-10? after',
            '',
            '',
            '',
            10,
          ),
        ),
      ),
      page(
        'Pass the note',
        `In 1985, Mani Chandy and Leslie Lamport found a trick that works without stopping. Whoever begins takes a photo of themselves and sends a note to everyone: “I’ve taken mine.” Whoever gets the first note takes theirs *right away*, and passes it on.

And whatever still arrives from someone before *their* note was on its way. Write it down as well. That’s all, and nobody had to stop working.`,
        walk(
          ':camera: Rome=Takes a photo: 90 coins. Then it sends the note to both.|:mail: The note=Travels on the same line as the coins, so it can’t overtake them.|:camera: Oslo=Gets the note and takes a photo right away: 90 coins.|:pin: Before the note=Coins that still arrive from Oslo before its note were on their way. Write them down.|:check: All notes in=90 + 90 + 80 + 40. Nothing’s missing.',
        ),
      ),
    ],
    [
      page(
        'What do you need it for?',
        `Imagine a program that’s been counting for three weeks on forty machines. One of them dies. Do you really want to start over? If there’s a photo from five minutes ago, you put everybody back to it and go on from there.

That’s how Flink does it, a system that counts endless streams: the note flows along with the data. You also need a photo like that to find out if a group’s stuck, or if it’s simply finished.`,
        story(
          ':camera: 10:00=A photo of all forty, without stopping.|:play: 10:04=They’re counting on.|:bolt: 10:05=Number 12 is dead.|:undo: 10:06=Everybody goes back to 10:00, and reads the last five minutes again.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'How many people are in this stadium?',
        `You’re sitting in a stadium and want to know how many people there are. There’s no announcement, and you can’t see all of them. You can only talk to whoever’s sitting next to you.

Is that possible? Yes. All you need is a cake.`,
        chips('you|your neighbor|?|?|?|?|?|?', [0]),
      ),
      page(
        'Share it equally, again and again',
        `One person has a whole cake, and all the others have nothing. Now everyone meets somebody by chance, and the two of them put their cake together and split it in half. Then they go on to somebody else.

After a few rounds, everybody has almost the same piece. If yours is one fiftieth, there are fifty of you. Nobody counted, and everybody knows the result.`,
        formula('1:one whole cake|÷|1/50:your piece|=|50:people'),
      ),
    ],
    [
      page(
        'Why does it work?',
        `When two people share, the total stays the same. No cake is lost, and none is added. Only the differences get smaller, and quickly: with each round, they shrink to about a third.

It works with any numbers. If everyone begins with their own temperature, they all end up with the *average*. If you know the average and how many you are, you also know the sum.`,
        lines('Highest:30 24 21.5 20.4 20.1 20|Lowest:10 15.5 18.3 19.5 19.9 20', 'round', '°C'),
      ),
      page(
        'Lose one answer, and it’s wrong forever',
        `A gives B half of its cake, and the message gets lost. A has already cut it, and B never got anything. From now on, a piece is missing in the whole system, and *nobody* will ever notice.

So the invariant needs protection: the piece is only given away once it’s confirmed, and each handover has a number, so it doesn’t happen twice. A sum that nobody checks will be wrong at some point.`,
        choose(
          'All answers arrive|One in twenty is lost',
          [
            '{}: together, it’s still one cake. All guess **50**.',
            '{}: together, it’s only 0.78 of a cake. All guess **64**, and all of them agree.',
          ],
          (i) => columns(i ? 'Cake left:78|Lost:22' : 'Cake left:100|Lost:0', '%'),
        ),
      ),
    ],
    [
      page(
        'A counter without a center',
        `And if you want to count clicks, on five servers, without asking each other every time? Then give each one its *own* number, and never touch those of the others. To get the total, add up all five. If two lists meet, take the larger number in each place.

It doesn’t matter in what order they meet, or how often. Nothing’s counted twice, because each number only ever grows, and only one server changes it.`,
        table(
          'Server|Its own|Knows from others\nA|12|B 7, C 3\nB|9!!|A 12, C 3\nTogether|12 + 9 + 3|= 24',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'August, 38 degrees',
        `A forest as large as a small town. Every hundred meters, there’s a box the size of a matchbox in a tree: a thermometer, a tiny radio, and two batteries. There’s no cable and no cell tower, only a watchtower at the edge that has a telephone.

At 14:20, under one of the trees, a piece of glass begins to glow. How does the tower hear about it?`,
        topo(
          'tree Glass:0:1.3x|tree A:1:0.6|tree B:1:1.9|tree C:2:1.2|tree D:3:0.4|tower Tower:4:0.9*',
          'Glass-A|Glass-B|A-C|B-C|C-D|D-Tower',
        ),
      ),
      page(
        'What can break?',
        `Everything, really. Some batteries are empty, a woodpecker has destroyed one box, and the fire itself burns down the messengers. There’s no server that knows everybody, and there never will be.

So nothing may depend on a certain box. That’s where this unit comes in: neighbors pass the message on to neighbors, and it finds its way around the gaps by itself.`,
        parts(
          'stack',
          ':bolt: An empty battery=The box is silent. The neighbors go around it.|:x: A fallen tree=Three boxes are gone. There’s a gap, and hopefully a way around it.|:flame: The fire=Burns down whoever reported it. So the message has to be quick.',
        ),
      ),
    ],
    [
      page(
        'Listening costs more than talking',
        `Here’s the surprise about small radios: what empties the battery isn’t sending, but *listening*. If a box listens all the time, it’s empty after a few days. So they sleep, wake up for a moment every few seconds, listen, and go back to sleep.

The longer they sleep, the longer the battery lasts, and the later the message arrives. Each hop has to wait until the next box wakes up.`,
        dial(
          'Wakes up every',
          '1|2|*4|8',
          (n) =>
            `If it wakes up every {} s, a message takes about **${Math.round(11 * (n / 2 + 0.2))} s** through the forest, and the batteries last **${Math.round(4200 / (40 / n + 1.1))} days**.`,
          (n) =>
            columns(
              `Seconds to the tower:${Math.round(11 * (n / 2 + 0.2))}|Weeks per battery:${Math.round(4200 / (40 / n + 1.1) / 7)}`,
              '',
            ),
        ),
      ),
      page(
        'Say it only once',
        `If each box repeats everything it hears, the message never comes to rest. It goes back and forth between two trees until both batteries are empty. So each message has a number, and whoever’s already heard it stays silent.

You know that from the first lesson of this course: whoever remembers what’s been done can calmly hear it twice.`,
        cluster(
          `remember = False                     # try True

class Box(Node):
    def start(self):
        self.heard = set()
        self.sent = 0

    def fire(self, number):
        self.on_alarm(self.name, number)

    def on_alarm(self, sender, number):
        if remember and number in self.heard:
            return
        self.heard.add(number)
        for tree in near[self.name]:
            if tree != sender:
                self.sent += 1
                self.send(tree, "alarm", number)`,
          'Let each box remember what it’s already heard. Set `remember` to `True`.',
          'remember = False                     # try True ~> remember = True',
          '/^all 5 heard it, 8 messages$/',
          `near = {"A": "BC", "B": "ACD", "C": "ABD", "D": "BCE", "E": "D"}
def scene():
    machines(Box, "A B C D E")
    delay(20)
    at(0, "A", "fire", 1)
    stop(150)
def end():
    heard = sum(1 in n.heard for n in nodes)
    return f"all {heard} heard it, {sum(n.sent for n in nodes)} messages"`,
        ),
      ),
    ],
    [
      page(
        'What goes with you out of the forest',
        `Nobody in charge doesn’t mean chaos. It means that everyone follows the same small rule, and the whole thing works out by itself. That holds for ten thousand servers just as well as for matchboxes in trees.

And one thing doesn’t work: to agree for certain. Gossip can’t say, “From now on, this is decided.” How hard that really is, and what can never be possible, is what the next unit’s about.`,
        cheat(
          'Nobody in charge',
          'Gossip: Tell a few, each round. After log(n) rounds, all know|Membership: Ask one by chance, then helpers, then suspect|Doubt: Learn the rhythm, and count the zeros|Hash tree: Same at the top, same everywhere|Phone book: 1, 2, 4, 8 … places on|Snapshot: Nothing may arrive that hasn’t been sent|Averages: Share in halves, and lose nothing',
        ),
      ),
    ],
  ),
]
