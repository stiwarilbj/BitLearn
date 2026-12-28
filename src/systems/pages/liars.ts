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
        `Suppose a process can pause for any length of time, messages arrive eventually but have no deadline, and one process may crash. Can a deterministic program always finish with everyone agreeing on a proposed choice?

In 1985, Fischer, Lynch and Paterson proved that some allowed schedule can keep the group undecided forever. That’s FLP. Most runs might finish quickly. A guarantee would have to cover *every* run.`,
        tiles(
          ':check: Never two answers=Nobody decides on pizza while somebody else decides on sushi|:clock: Always finished=At some point, everyone who’s still there has decided|:zap: Valid choice=If everyone proposes pizza, the decision has to be pizza',
        ),
      ),
    ],
    [
      page(
        'What can you do about the fifth vote?',
        `Try three ways to count the votes. The first four messages might come from different friends at each phone. Compare the decision rules when Eve’s vote arrives late. Assume everyone will pick a place that somebody proposed.`,
        choose(
          'Wait for all five|Go with four, whatever comes|Go with four, but only if it’s clear',
          [
            '{}: if one’s phone is broken, nobody ever eats.',
            '{}: one person hears 3 to 1 for pizza. Another hears a tie and picks sushi. They disagree.',
            '{}: two groups of four can’t have opposing majorities here. But a tie can keep coming back.',
          ],
          (i) =>
            table(
              `Wish,Kept?/Never wrong,${i === 1 ? 'no!!' : 'yes'}/One may crash,${i ? 'yes' : 'no!!'}/Always finished,${i < 2 ? (i ? 'yes' : 'if all are there') : 'no!!'}`,
            ),
        ),
      ),
      page(
        'Flip a coin',
        `A delayed vote can leave everybody stuck at two against two. Random choices can break the tie. Move the slider to see how much uncertainty remains after a few independent rounds.

Here the chance of success is an example. A protocol still needs a rule that prevents conflicting decisions. The coins help it make progress.`,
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
        `Random election timers give one candidate a head start. It still needs time to collect a majority before a competing election gets going. A long partition can prevent that for as long as it lasts.

Raft protects committed entries during the delay. Progress needs a reachable majority and a stretch of reliable communication. Randomness alone gives you no deadline.`,
        cheat(
          'No clock, no promise',
          'The proof: FLP, from 1985|Assumptions: Deterministic rules, unbounded delay, one possible crash|Safety: No conflicting decisions|Limit: Some schedules can prevent a decision forever|Raft: Stagger elections and allow time for a majority to reply',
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
        `Red gets two promises for proposal 6. Each aunt reports the highest-numbered proposal she has accepted, if any. Flip the card to see why Red may have to give up “Pepper”.

If several names come back, use the one with the *highest accepted number*. A promise alone has no name attached. Only when all the replies in this majority report empty notebooks can Red pick freely.`,
        flip(
          'All notebooks are empty=Red may propose “Pepper”. Nothing can have been chosen yet.',
          'One of them says “Momo”=Red proposes “Momo”, too, with the higher number. It may already be final.',
          table('Aunt,Says to number 6/Greta,yes. Nothing yet/Ines,yes. Nothing yet'),
          table('Aunt,Says to number 6/Greta,yes. I have Momo (5)!!/Ines,yes. Nothing yet'),
        ),
      ),
      page(
        'Why it can’t go wrong',
        `Suppose Greta and Paula both accepted Momo at 5. Every later majority includes at least one of them. At 6, Red sees Momo from Greta, even if Ines still has Pepper from 3.

The same argument repeats at 7. If a newer acceptance has replaced Greta’s entry, that proposal also had to carry Momo forward. That’s why the largest accepted number matters.`,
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
          'Promise: “Nobody below 5 from now on”|Propose: Only with a majority of promises|The rule: Use the value with the highest accepted number reported by that majority|Chosen: As soon as a majority has it under one number|Danger: Two who keep overtaking each other. So let one of them lead.',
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
        `You’re number 2. The chief tells you to attack, and number 3 tells you to stay. Switch between the stories. Your two messages are identical.

An honest chief would require you to attack. But if the chief lied, number 3 could have the opposite view and the same reason to stay. With only these messages, no rule guarantees both obedience to an honest chief and agreement.`,
        flip(
          'The chief is lying=It told you “attack” and told number 3 “stay”. Number 3 is honest and says so.',
          'Number 3 is lying=The chief told both of you “attack”. Number 3 just claims that it was “stay”.',
          hears,
          hears,
        ),
      ),
      page(
        'The fourth one tips the scale',
        `With four people and one liar, an honest chief has at least two honest helpers. Each hears the chief directly and gets a matching report from the other. If the chief lies, all three helpers are honest. They share what they heard and vote on the same three reports.

The [[Byzantine generals|byzantine]] model here assumes timed rounds. You know who spoke to you, but you can’t prove to others what they said. Under these rules, tolerating *f* liars takes at least *3f + 1* participants.`,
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
        `Think about the failures your service has to survive. A crash stops a server from talking. A faulty server might keep talking and give different answers to different peers. A software bug can do that even inside a single data center.

Ask which failures the protocol covers and what evidence a new leader can verify. Four replicas running the same faulty update can all fail together.`,
        cheat(
          'Crashing or lying',
          'Crash: A majority of two can still work in a group of three|Conflicting reports: Four can agree with one liar under these rules|Goal: Honest participants agree, even if they can’t name the liar|Shared risks: Count independent failures',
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
        `Four replicas handle the same dinner orders. For each slot the leader sends a proposal. The backups compare notes, then everyone who has enough evidence sends a commitment.

Follow order 17 through a normal round of PBFT, short for Practical Byzantine Fault Tolerance. One of the four replicas may lie.`,
        walk(
          ':phone: Propose=The leader calls out, “Number 17 is pasta,” and signs it.|:users: Compare=Each backup sends a prepare. The proposal and two matching prepares suffice to mark order 17 prepared.|:check: Commit=Each prepared replica sends a commit. Wait for three matching commits, counting your own.|:flag: Do it=Once prepared and committed, serve order 17 after 16. The guest waits for two matching replies.',
        ),
      ),
      page(
        'Why isn’t the second round enough?',
        `Imagine you alone collected enough prepares for pasta when the leader failed. The replacement might collect three reports that leave you out. That’s why you wait before serving it.

Three matching commits mean at least two honest replicas prepared the order. Every set of three reports includes one of those two. The next leader must show the reports and follow the recovery rules, so the others can check its choice.`,
        steps('I heard “pasta”|Three of us heard “pasta”|Three of us know that|Cook it'),
      ),
    ],
    [
      page(
        'What the caution costs',
        `Castro and Liskov described PBFT in 1999. The backups send prepares to their peers, and the replicas that become prepared send commits. Count each recipient separately and the cost grows roughly with the square of the group size.

For a quick estimate, count two full exchanges. Each server sends to every other server once per exchange. With 4 servers that’s 24 messages. With 100 it’s 19,800. This estimate leaves out client traffic and recovery.`,
        columns(
          '4 servers:24|7 servers:84|10 servers:180|22 servers:924',
          '',
          'Two full exchanges, estimated messages',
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
