import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  ladder,
  lengths,
  lesson,
  lines,
  links,
  page,
  steps,
  story,
  table,
  tiles,
  topo,
  venn,
  walk,
} from '../../read/model.ts'
import { python } from '../../run/model.ts'

const hears = table('Who said it,What they said/The chief,attack/Number 3,the chief told me stay!!')

export const liars = [
  lesson(
    [
      page(
        'Two hills and a valley',
        `Two armies are camped on two hills, with a castle in the valley between them. If both attack at the same moment, they win. If only one does, it’s lost.

There’s no phone. A rider has to go through the valley, and some of them never arrive. So general A writes, “Tomorrow at six.” How does A find out that the letter got through?`,
        topo(
          'mountain Hill A:0:0*|crown Castle:1.5:1|mountain Hill B:3:0',
          'Hill A>Hill B:tomorrow at six~|Hill A-Castle|Hill B-Castle',
        ),
      ),
      page(
        'One more letter',
        `Easy: B confirms. But the rider with “Got it” has to cross the same valley. B doesn’t know if A has read it, and without that, A won’t attack. So B isn’t sure either.

Then A confirms the confirmation. Now A is the one who doesn’t know if it’s arrived. Each letter answers the last question and asks the same one again.`,
        ladder(
          'Hill A|Hill B',
          '0>1:0:14:Six o’clock|1>0:22:36:Got it|0>1:44:58:Got your “got it”|1>0x:66:80:And I got that',
        ),
      ),
    ],
    [
      page(
        'Maybe the plan’s just not clever enough?',
        `Couldn’t there be a perfect exchange, with 10 letters or with 1,000? No, and the proof fits on this page. Go through it step by step.

It’s one of the first proofs in this field. The puzzle’s from 1975, and Jim Gray gave it its name three years later.`,
        walk(
          ':list: Suppose=There’s an exchange after which both attack for certain. Take the shortest one there is.|:mail: The last letter=It could get lost, and whoever sent it wouldn’t notice. So the sender attacks either way.|:users: The other one=Has to attack as well then, even without that letter. Or else one of them would be alone.|:scissors: So=The letter wasn’t needed. Without it, the exchange is shorter, and still works.|:x: But=We took the shortest one. That can’t be. So there’s no such exchange.',
        ),
      ),
      page(
        'Certain, no. Likely, yes.',
        `So nobody can be *certain*. But you can make the doubt as small as you like: send several riders with the same letter. Only if every one of them is caught does the letter get lost.

That’s how networks do it. A packet that isn’t confirmed is sent again, and again. The doubt shrinks each time, and it never quite reaches zero.`,
        dial(
          'Riders',
          [1, 10, 2],
          (n) =>
            `Three of ten riders get caught. With {} of them, the letter’s lost **${n > 7 ? 'less than once in 10,000 times' : `${+(30 * 0.3 ** (n - 1)).toFixed(3)} percent of the time`}**.`,
          (n) =>
            columns(
              `Arrives:${+(100 - 100 * 0.3 ** n).toFixed(1)}|All caught:${+(100 * 0.3 ** n).toFixed(1)}`,
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'Give up “at the same moment”',
        `Real systems get around it by asking for less. They don’t need two sides to act *at the same moment*, only that both *end up* doing the same.

So one side decides, writes it down, and that’s it. The other one keeps asking until it hears the answer. For a while, it doesn’t know. But it never does the wrong thing, only the right one a little later.`,
        cheat(
          'Two generals, in practice',
          'Can’t have: Both sides certain, over a line that loses messages|Instead: One decides, and the other asks until it knows|Repeat: Every message, with the same number, so twice does no harm|Payment timed out?: Ask what happened to number 81. Don’t just pay again.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'Gone, or just slow?',
        `Five friends vote by text message on where to eat. Four have answered. The fifth hasn’t. Is the battery empty, or are they still typing?

If you wait, you might wait forever. If you don’t, the missing vote may turn up a minute later and change the result. From the outside, “gone” and “slow” look exactly alike. That small thing is behind the most famous proof of this field.`,
        table('Friend,Vote/Ana,pizza/Ben,sushi/Cleo,pizza/Dan,sushi/Eve,typing? Or gone?!!'),
      ),
      page(
        'Three wishes, and one too many',
        `In 1985, Michael Fischer, Nancy Lynch, and Michael Paterson proved this: if messages can take *any* amount of time, and a single server may crash, no program can promise all three of these.

It’s called FLP, after their names. It doesn’t say that agreement’s impossible. It says that there’s always some unlucky order of messages in which it isn’t finished yet.`,
        tiles(
          ':check: Never two answers=Nobody decides on pizza while somebody else decides on sushi|:clock: Always finished=At some point, everyone who’s still there has decided|:zap: One may crash=And the others go on without it',
        ),
      ),
    ],
    [
      page(
        'What can you do about the fifth vote?',
        `Try all three. Each of them gives up one of the wishes, and the proof says that it can’t be any other way.`,
        choose(
          'Wait for all five|Go with four, whatever comes|Go with four, but only if it’s clear',
          [
            '{}: if one’s phone is broken, nobody ever eats.',
            '{}: some hear 3 to 1, others 2 to 2. Half of you will be in the wrong restaurant.',
            '{}: that’s never wrong. But it might be a tie again and again, and you go on voting.',
          ],
          (i) =>
            table(
              `Wish,Kept?/Never wrong,${i === 1 ? 'no!!' : 'yes'}/One may crash,${i ? 'yes' : 'no!!'}/Always finished,${i < 2 ? (i ? 'yes' : 'if all are there') : 'no!!'}`,
            ),
        ),
      ),
      page(
        'Flip a coin',
        `Everyone hears two against two and votes the same way again. If the network’s unlucky enough, that goes on forever. The way out was found in 1983: at a tie, everybody flips a coin.

The proof only covers programs that always do the same thing in the same situation. Bad luck can’t prepare for a coin.`,
        dial(
          'Rounds',
          [1, 12, 3],
          (n) =>
            `If each round has a chance of 1 in 3 to break the tie, after {} rounds it’s still open **${+(100 * (2 / 3) ** n).toFixed(n > 8 ? 1 : 0)} percent** of the time.`,
          (n) =>
            columns(
              Array.from({ length: Math.min(n, 6) }, (_, i) => {
                const r = n > 6 ? n - 5 + i : i + 1
                return `${r}:${+(100 * (2 / 3) ** r).toFixed(1)}`
              }).join('|'),
              '%',
              'Still undecided after so many rounds',
            ),
        ),
      ),
    ],
    [
      page(
        'What Raft gives up',
        `Now you know why Raft waits a *random* time before an election. If all of them started at the same moment, they’d split the votes again and again. Chance breaks the tie.

And you know what every honest system promises: it’s *never* wrong, whatever the network does. And it gets finished as soon as the network behaves for a moment. If someone promises you more than that, ask how they got around the proof.`,
        cheat(
          'No clock, no promise',
          'The proof: FLP, from 1985|It needs: No limit on delays, and one possible crash|Always kept: Never two different answers|Given up: A promise of when it’s done|The way out: Random waiting times, and timeouts that are only a guess',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'What’s the cat called?',
        `A cat has moved in, and it needs a name. Three aunts keep the family’s notebooks, and a name counts as soon as *two* of them have written it down. Then it’s final.

Two cousins call around at the same time. Blue wants “Momo”, and Red wants “Pepper”. If each aunt simply writes down the first name that comes in, it could go like this. And now it’s stuck, because the third aunt isn’t home.`,
        table('Aunt,In the notebook/Greta,Momo/Ines,Pepper!!/Paula,not at home'),
      ),
      page(
        'First ask, then name',
        `So each cousin calls twice, with a number that’s never been used before. The first call only asks, “Do you promise not to listen to anyone with a number below 5?” The second one says, “Then please write down Momo.”

If someone else has asked with a higher number in the meantime, the aunt says no. Then Blue has to start over, with a new number.`,
        ladder(
          'Blue|Greta|Ines',
          '0>1:0:10:Promise 5?|0>2:14:28:Promise 5?|1>0:20:34:Yes|2>0:42:56:Yes|0>1:66:76:Momo (5)!|0>2:80:94:Momo (5)!',
        ),
      ),
    ],
    [
      page(
        'The one clever rule',
        `What if a name’s been chosen already, and Red doesn’t know? Red asks for promises with a higher number and gets them. If Red could now write “Pepper”, there’d be two final names.

That’s why the aunts say what’s already in their notebooks. And whoever finds a name there has to propose *that one*, and give up their own.`,
        flip(
          'All notebooks are empty=Red may propose “Pepper”. Nothing can have been chosen yet.',
          'One of them says “Momo”=Red proposes “Momo”, too, with the higher number. It may already be final.',
          table('Aunt,Says to number 6/Greta,yes. Nothing yet/Ines,yes. Nothing yet'),
          table('Aunt,Says to number 6/Greta,yes. I have Momo (5)!!/Ines,yes. Nothing yet'),
        ),
      ),
      page(
        'Why it can’t go wrong',
        `Two of three have written “Momo”. For anything new, Red also needs promises from two. And two groups of two among three aunts always have one in common. That aunt knows about Momo and says so.

So the name spreads by itself, as soon as somebody asks. It’s a majority again, as with quorums. Only that here, the value’s final.`,
        links('Greta|Ines|Paula', 'has Momo|asked by Red', '0>0|1>0|1>1|2>1', '', [1]),
      ),
    ],
    [
      page(
        'Paxos, and what became of it',
        `This is Paxos, by Leslie Lamport. The paper tells it as the story of a parliament on a Greek island. It was sent in in 1990 and only appeared in 1998, partly because the reviewers wanted the island taken out.

It agrees on *one* value. For a log, you do it again for each line, and skip the first call as long as the same one is leading. Raft does the same thing, but was designed to be easy to explain.`,
        cheat(
          'Paxos in five lines',
          'Promise: “Nobody below 5 from now on”|Propose: Only with a majority of promises|The rule: If one has a value, propose that one|Chosen: As soon as a majority has it under one number|Danger: Two who keep overtaking each other. So let one of them lead.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'It’s 71 degrees in the kitchen',
        `So far, servers could crash, but they were honest. A broken one kept quiet. Now for a different kind: it goes on talking, and what it says is wrong.

It doesn’t have to be evil. A flipped bit, an old version, a broken sensor will do. With three thermometers, you simply go with the two that agree. That’s how airplanes do it. But it gets harder if the liar says *something different to everyone*.`,
        columns('Kitchen A:20|Kitchen B:20|Kitchen C:71', '°'),
      ),
      page(
        'The liar with two faces',
        `A chief gives an order, and the others only have to do the same thing. If the chief’s honest, they should do what it said.

But this chief tells one of them “attack” and the other “stay”. Nobody notices, because each of them only knows their own order. A crash would have been harmless compared to this. So they have to talk to each other: “What did it tell *you*?”`,
        topo(
          'crown Chief:1.5:0*|user Two:0:1.1|user Three:3:1.1',
          'Chief>Two:attack*|Chief>Three:stayx|Two-Three',
        ),
      ),
    ],
    [
      page(
        'Two stories, one view',
        `You’re number 2, and you hear two things. Switch between the two stories and look at the table each time. What do you see?

Exactly the same. So with three, there’s no program in the world that can tell you who’s lying, however long you go on asking.`,
        flip(
          'The chief is lying=It told you “attack” and told number 3 “stay”. Number 3 is honest and says so.',
          'Number 3 is lying=The chief told both of you “attack”. Number 3 just claims that it was “stay”.',
          hears,
          hears,
        ),
      ),
      page(
        'The fourth one tips the scale',
        `With four, each of the three helpers hears three things: what the chief said, and what the other two say it said. One liar can only spoil one of the three. Two are right, and that’s a majority.

In general, it takes *more than three times* as many as there are liars. Leslie Lamport, Robert Shostak, and Marshall Pease proved it, and in 1982, they called it the [[Byzantine generals|byzantine]] problem.`,
        dial(
          'Liars',
          [1, 5, 1],
          (n) =>
            `For {} of them, you need at least **${3 * n + 1}**, and so **${2 * n + 1}** honest ones.`,
          (n) => columns(`Liars:${n}|Honest:${2 * n + 1}|Together:${3 * n + 1}`),
        ),
      ),
    ],
    [
      page(
        'Do you need this?',
        `In your own data center, usually not. Your servers crash, but they don’t plot against you. There, checksums against flipped bits and a simple majority are enough.

It’s different when the servers belong to *different* people: several banks, or strangers on the internet. Or when a mistake costs lives, as in an airplane or a spacecraft.`,
        cheat(
          'Crashing or lying',
          'Crash: Says nothing. 3 servers survive one|Lie: Says something else to everyone. 4 survive one|Signatures: Prove who said it, so nobody can twist it|Your own servers: Majority and checksums|Other people’s: Plan for liars',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'A waiter with a grudge',
        `Four cooks in a kitchen, and a waiter who calls out the orders. Today, the waiter has a grudge. Two cooks hear “Table 1: pasta,” and the other two hear “Table 1: fish.”

Cooks who simply trust the waiter will make both. So they have a rule: nobody touches a pan until they’ve talked to each other. And because one of the cooks may be in on it, they also count how many say the same thing.`,
        topo(
          'person Waiter:1.5:0*|user Ana:0:1.1|user Ben:1:1.1|user Cem:2:1.1|user Dora:3:1.1',
          'Waiter>Ana:pasta*|Waiter>Ben|Waiter>Cem|Waiter>Dora:fishx',
        ),
      ),
      page(
        'How many have to agree?',
        `Four servers, one of them lying. If you wait for all four, the liar just stays silent, and you’re stuck. So three have to be enough.

Are three also *safe*? Imagine that three say “pasta” and three say “fish”. That makes six votes from four servers, so two of them voted twice. Only one is a liar. The other one’s honest, and honest ones don’t vote twice. So it can’t happen.`,
        venn('1 for pasta', '2 in both', '1 for fish', 'b'),
      ),
    ],
    [
      page(
        'Three rounds',
        `Here’s how a group decides on one order, with four servers and one possible liar. In every round, you wait until *three* say the same.`,
        walk(
          ':phone: Propose=The leader calls out, “Number 17 is pasta,” and signs it.|:users: Compare=Everyone tells everyone what they’ve heard. If three have heard pasta, nobody else can collect three for fish.|:check: Commit=Everyone tells everyone, “I’ve seen three.” Now you know that others know it, too.|:flag: Do it=With three of those, the order’s final. The guest waits for two equal answers, because one of two is surely honest.',
        ),
      ),
      page(
        'Why isn’t the second round enough?',
        `After the second round, you know that it’s pasta. But do the *others* know that you know? If the leader disappears now, the next one asks around, and might not hear of your three votes at all.

The third round makes sure of that. Once three have said, “I’ve seen it,” at least two of them are honest, and every new leader will hear it from one of them.`,
        steps('I heard “pasta”|Three of us heard “pasta”|Three of us know that|Cook it'),
      ),
    ],
    [
      page(
        'What the caution costs',
        `Miguel Castro and Barbara Liskov published this in 1999, and it’s called PBFT. Before that, many thought it was only theory. Theirs was hardly slower than a normal server.

The price is the talking. In two of the rounds, everyone talks to everyone. With 4 servers, that’s nothing. With 100, each decision takes about 20,000 messages. That’s why these groups are small, or why they send the votes through the leader, as newer versions do.`,
        columns(
          '4 servers:24|7 servers:84|10 servers:180|22 servers:924',
          '',
          'Messages for one decision',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'A diary that gives you away',
        `Every page of this diary begins with the [[fingerprint]] of the page before. If you change a word on page 2, its fingerprint changes. Now page 3 begins with the wrong one, so you have to change it as well. And then page 4.

Nobody can secretly change something old. You’d have to rewrite everything after it. The pages are called *blocks*, and together they’re a chain.`,
        table('Page,Begins with,Its own/1,–,7f3a/2,7f3a,c041/3,c041,9be2/4,9be2,15d8'),
      ),
      page(
        'Strangers can’t vote',
        `“The majority decides” assumes that you know who’s in the group. On the open internet, anyone could show up as 10,000 servers and win every vote. It costs them nothing.

So in 2008, somebody using the name Satoshi Nakamoto had an idea: don’t count heads, count *work*. Whoever wants to add a page has to solve a boring puzzle first. And you can’t fake computing time.`,
        compare(
          'One vote for each name=Ten thousand invented names beat a hundred real people',
          'One vote for each hour of work=Ten thousand names on one computer still only have the power of one computer',
        ),
      ),
    ],
    [
      page(
        'Work that anybody can check',
        `The puzzle: find a number that makes the block’s fingerprint begin with zeros. There’s no trick to it, so you just have to try one after the other. But checking the result takes a single step.

Every zero makes it about 16 times harder. Bitcoin sets the difficulty so that all the computers in the world together need about ten minutes for a block.`,
        python(
          `from hashlib import sha256

page = "Ana pays Ben 50"
zeros = 2                        # try 3

def name(number):
    text = f"{page} {number}"
    return sha256(text.encode()).digest().hex()

number = 0
while not name(number).startswith("0" * zeros):
    number += 1
print("found:", name(number)[:16])
print("tries:", number + 1)`,
          'Ask for one more zero. Set `zeros` to `3`, and compare the number of tries.',
          'zeros = 2                        # try 3 ~> zeros = 3',
          '/^found: 000/',
        ),
      ),
      page(
        'Why you wait for six blocks',
        `Suppose somebody wants to take back a payment. They have to build another end for the chain, one without it, and overtake all the others. The longest chain counts.

The deeper the payment is, the further behind they start. With a tenth of all the computers, it soon becomes hopeless. With more than half, they’d always win in the end.`,
        dial(
          'Blocks on top of it',
          [1, 8, 2],
          (n) =>
            `With {} on top, someone with a tenth of the power succeeds **${['20', '5.1', '1.3', '0.35', '0.09', '0.02', '0.006', '0.002'][n - 1]} percent** of the time.`,
          (n) =>
            lines(
              `10 percent:${[20.5, 5.1, 1.3, 0.3, 0.1, 0, 0, 0].slice(0, Math.max(2, n)).join(' ')}|30 percent:${[62.8, 44.6, 32.5, 23.9, 17.7, 13.2, 9.9, 7.4].slice(0, Math.max(2, n)).join(' ')}`,
              'blocks on top',
              '% succeed',
            ),
        ),
      ),
    ],
    [
      page(
        'What strangers cost',
        `Bitcoin manages about seven payments a second, and a payment’s only really safe after an hour. The work uses as much electricity as a whole country. In 2022, Ethereum changed its rules: in place of work, you put down a deposit, and you lose it if you cheat. That saves more than 99.9 percent of the energy.

Before you suggest a blockchain in an interview, ask one question: is there really nobody that all of them trust?`,
        cheat(
          'Who’s in the group?',
          'All of it’s yours: A database, with a leader and a majority|You know each other: Three rounds with signatures|Total strangers: Work or a deposit, and patience|Only want to notice changes?: The chain of fingerprints is enough. Git does that.',
        ),
      ),
    ],
  ),
  lesson(
    [
      page(
        'Who gets to hold the pen?',
        `Four banks send each other money all day long. Each keeps its own book, and every evening, forty people compare the lists, because something never matches. They’d like to share one.

But who’s going to keep it? Whoever holds the pen could add a zero, and none of the four wants to give it to one of the others. They compete with each other, after all.`,
        topo(
          'office Rome:0:0|office Oslo:3:0|office Cairo:0:1.2|office Lima:3:1.2|log One book:1.5:0.6*',
          'Rome-One book|Oslo-One book|Cairo-One book|Lima-One book',
        ),
      ),
      page(
        'First, what could happen?',
        `Before you draw anything, make a list. A bank may be down for an hour. The line between two of them may be cut. One of them may have been hacked and send wrong numbers. And a genuine order may be sent twice, by mistake or on purpose.

At most *one* bank lies at a time. Write that down as well, because everything you promise depends on it.`,
        story(
          ':zap: 09:12=Oslo’s data center has no power|:scissors: 11:40=The line between Rome and Lima is cut|:bug: 14:05=Cairo’s been hacked, and it sends each bank a different list|:copy: 16:30=An old order from Rome shows up again',
        ),
      ),
    ],
    [
      page(
        'Four ways to share a book',
        `You’ve seen all of them by now, here or in earlier units. Go through the four, and look at two things: what could one lying bank do, and how long does Rome have to wait until a payment’s certain?`,
        choose(
          'One bank keeps it|Leader and majority|Three rounds, signed|A chain with work',
          [
            '{}: fast and simple, and three of the four will never agree to it.',
            '{}: survives a crash. But a leader that lies tells each one something else, and they believe it.',
            '{}: four banks survive one liar, and an order’s final in under a second.',
            '{}: even strangers could join. But every payment would take an hour, and nobody here is a stranger.',
          ],
          (i) =>
            code(
              [
                'one liar:  book is wrong\nfinal in:  0.05 s',
                'one liar:  book is wrong\nfinal in:  0.1 s',
                'one liar:  book is right\nfinal in:  0.4 s',
                'one liar:  book is right\nfinal in:  3600 s',
              ][i],
              [i > 1 ? 0 : -1],
            ),
        ),
      ),
      page(
        'The path of one payment',
        `Rome wants to send Oslo 500. Follow the order to see which idea does which job. None of them is new, and each one covers a gap that the others leave open.`,
        walk(
          ':key: Sign=Rome signs the order. Nobody else can write one in Rome’s name, or change the amount.|:list: Number=Every order has a number. If it comes a second time, it’s skipped.|:users: Agree=Three rounds, and three of four have to say the same. Now its place in the book is fixed.|:scissors: Check=Does Rome have 500? Everybody calculates it for themselves, in the same order, and gets the same result.|:link: Chain=Each page holds the fingerprint of the one before. So an auditor can check years later that nothing was changed.',
        ),
      ),
    ],
    [
      page(
        'What you should take with you',
        `This was the darkest corner of the subject: lost letters, endless ties, and liars. For each of them, somebody first proved what *can’t* be done. And then the useful answer was to ask for a bit less, or to say exactly what you assume.

That’s what you should sound like in an interview. Not “it can’t fail”, but “it holds as long as at most one of four is lying”.`,
        cheat(
          'Limits, liars, and proofs',
          'Two generals: Never certain. One decides, the other asks|FLP: Never wrong, but no promise of when|Paxos: Ask first, and keep the value you find|One liar: Four servers, three votes|Strangers: Votes must cost something|Say it out loud: What do you assume?',
        ),
      ),
    ],
  ),
]
