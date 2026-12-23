import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  balance,
  choose,
  compare,
  dial,
  flip,
  labels,
  lanes,
  lengths,
  lesson,
  map,
  page,
  sim,
  steps,
  story,
  strip,
  table,
  talk,
  tiles,
  venn,
  versus,
  waffle,
  walk,
} from '../../read/model.ts'

const grow =
  (who: string, s: string, more = 1) =>
  (i: number) =>
    lanes(
      who,
      s
        .split('|')
        .slice(0, i + more)
        .join('|'),
    )
export const quorums = [
  lesson(
    [
      page(
        'How many witnesses?',
        `You sign a contract, and the law asks for two witnesses. If the same witness signs twice, you still have one. And someone who says *I’ll sign it later* doesn’t count either.

A [[quorum]] is a number of witnesses. You decide in advance how many you need, and an operation counts as done when that many have confirmed.`,
        waffle('Confirmed:3|Not yet:2'),
      ),
      page(
        'Between one and all',
        `If you wait for *one* reply, you’re fast, and a single crash can destroy the data. If you wait for *all* of them, you’re safe, and a single slow machine stops everything.

A quorum lets you choose something in between. Here are five copies with different response times.`,
        dial(
          'Replies to wait for',
          [1, 5, 3],
          (n) =>
            `Waiting for {} of 5 copies takes **${[8, 11, 14, 60, 900][n - 1]} ms**, and ${n === 1 ? 'one crash can lose the data' : `the data survives **${n - 1}** ${n === 2 ? 'crash' : 'crashes'}`}.`,
          (n) => bars('A|B|C|D|E', [8, 11, 14, 60, 900], 'Response time in ms', '', 900),
        ),
      ),
    ],
    [
      page(
        'The slow ones don’t matter',
        `There’s a nice side effect. In any group, somebody is always having a bad moment. If you need three of five, the two slowest have no influence on you.

You ask all five, take the first three answers and move on. The other two get the data as well, just a bit later.`,
        story(
          'Send=The write goes to all five.|First=A answers after 8 ms. One.|Second=B answers after 11 ms. Two.|Third=C answers after 14 ms. Three, so we’re done. D and E finish in the background.',
        ),
      ),
      page(
        'What does “stored” mean?',
        `A machine can say *got it* when the data is in memory or when it’s on disk. The first is faster. The second survives a power cut.

If three machines have it only in memory and the whole building loses power, three witnesses are worth nothing.`,
        python(
          `stored_in = "memory"  # try "disk"
servers = ["A", "B", "C"]
print(len(servers), "servers say: got it")

# The lights go out in the whole building.
copies = servers if stored_in == "disk" else []
print("copies left:", len(copies))`,
          'Write to disk first: set `stored_in` to `"disk"`.',
          'stored_in = "memory" ~> stored_in = "disk"',
          'copies left: 3',
        ),
      ),
    ],
    [],
    [
      'The goal is three different machines that have stored the write. Look at which machines have replied so far and whether each counts once.',
      'A reply counts only if the machine has really stored the write. A promise in memory or no reply at all doesn’t.',
    ],
    [
      'A quorum counts different machines, so a second reply from the same one adds nothing.',
      'Only confirmed, durable copies count toward the number you need.',
    ],
  ),
  lesson(
    [
      page(
        'Two groups in a small room',
        `There are 5 chairs in a room. First, 3 people sit down, and later they leave. Then another 3 come in and sit down. At least one chair was used by both groups. It has to be so. There aren’t enough chairs to avoid it.

That simple fact is behind most of the storage systems you use.`,
        strip('W|W|W + R|R|R', [2], '1|2|3|4|5'),
      ),
      page(
        'The rule',
        `Let *N* be the number of copies, *W* the number that store each write and *R* the number you ask when reading. Here, N is 5 and the other two are 2. Write and read, and you'll meet only old copies.

If W + R is more than N, every read meets at least one copy that has the latest write. Why? The writers leave N − W copies without the new value. If you ask more than that, they can't all be from the wrong group.`,
        sim(
          'quorum',
          { n: 5, w: 2, r: 2 },
          'Keep all five copies. Change W or R until three writes and three reads go by without an old answer.',
          'n=5 writes>=3 reads>=3 old=0',
        ),
      ),
    ],
    [
      page(
        'Move the weight around',
        `The rule leaves you some freedom. If your system reads all day and hardly writes, make reading cheap and writing expensive. If it collects data from sensors, do the opposite.

All three settings below obey the rule for five copies.`,
        choose('W 5, R 1|W 3, R 3|W 1, R 5', [
          'With {}: reads are very fast, and **one** broken copy stops all writes.',
          'With {}: both need three, and **two** copies may fail.',
          'With {}: writes are very fast, and **one** broken copy stops all reads.',
        ]),
      ),
      page(
        'It only counts in one group',
        `The argument with the chairs works because there are exactly five chairs. If the second group sits in *another room*, the two never meet.

So the members have to be fixed. When you add or replace machines, you need a careful procedure, or for a moment there will be two groups that don’t overlap.`,
        venn('Write', '1', 'Read', 'b'),
      ),
    ],
    [
      page(
        'Meeting isn’t knowing',
        `You’re now sure that one of the replies is current. But which one? The three copies you’ve asked may give you three different values, and they all sound confident.

The rule guarantees that the right answer is *in the pile*. Finding it is the next lesson.`,
        talk('Copy 1: It’s “tea”.|Copy 3: It’s “juice”.|Copy 5: It’s “tea”.'),
      ),
    ],
    [
      '',
      'Seven copies, five of them have the write. How many could have missed it? Ask one more than that.',
    ],
    [
      'Reads and writes are sure to meet when together they’re larger than the number of copies.',
      'With more writers you need fewer readers, as long as the two add up to more than all.',
    ],
  ),
  lesson(
    [
      page(
        'Don’t take a vote',
        `Three friends tell you when the party starts. Two say eight, one says nine. You’d go at eight, right? But the one who said nine has talked to the host *today*, and the others heard about it last week.

Freshness isn’t a matter of majority. You have to ask *when did you hear that?*`,
        talk('Ana (last week): Eight.|Ben (last week): Eight.|Cleo (today): They moved it to nine.'),
      ),
      page(
        'Every value carries its version',
        `So copies don’t reply with just a value. They reply with a value *and* its version. The reader takes the highest one.

For this to work, versions must be comparable, and a copy must never replace a higher version with a lower one.`,
        story(
          'Ask=Read three of five copies.|Compare=v6 “tea”, v8 “juice”, v7 “water”.|Pick=v8 is the highest, so the answer is “juice”.|Notice=Two copies are behind. Why not tell them?',
        ),
      ),
    ],
    [
      page(
        'Repair while you read',
        `The reader now knows something valuable: who has the newest version and who doesn’t. It can send v8 to the copies that are behind. This is called [[read repair]].

It’s almost free, and it works best for data that’s read often. Popular records heal themselves.`,
        compare(
          'Before the read=Copies 2 and 4 are behind.',
          'After the read=Copy 2 was asked and has been repaired. Nobody asked copy 4.',
          strip('v8|v6|v8|v7|v8', [1, 3]),
          strip('v8|v8|v8|v7|v8', [3]),
        ),
      ),
      page(
        'What nobody reads',
        `A record that’s never read is never repaired this way. If the machines with the new version fail one after another, only the old one is left.

So there’s a second process in the background. It compares copies in pairs, finds the differences and fixes them, slowly and all the time.`,
        python(
          `copies = {"A": [10, 20, 30, 40], "B": [10, 20, 30, 40]}

def checksum(block):
    return sum((i + 1) * value for i, value in enumerate(block)) % 97

for number, start in enumerate((0, 2), start=1):
    a = checksum(copies["A"][start:start + 2])
    b = checksum(copies["B"][start:start + 2])
    # Equal checksums: skip the whole block.
    print("block", number, "is equal" if a == b else "differs")
    if a != b:
        print("look inside block", number)`,
          'Damage one record on B: change its `40` to `41`.',
          '"B": [10, 20, 30, 40] ~> "B": [10, 20, 30, 41]',
          'look inside block 2',
        ),
      ),
    ],
    [
      page(
        'A tie needs a rule',
        `What if two copies have the *same* version number and different values? With a single leader, that can’t happen. With several writers, it can, and then the number doesn’t help.

You’ve seen the tools for it: a list of counters shows that it’s a real [[conflict]], and then somebody has to merge. We’ll come back to that in the unit on concurrent updates.`,
        versus('v8 and v7: Take the higher one; Done', 'v8 and v8: Different values; A real conflict'),
      ),
    ],
    [
      '',
      'Compare each reply with the winning version. Everyone who answered with something lower needs an update.',
    ],
    [
      'The highest version decides, not the first reply or the most frequent one.',
      'A read shows you which copies are behind, so you can repair them right away.',
    ],
    'Fast, but two versions behind.|The highest number wins, even in last place.|Close by, and one version behind.',
  ),
  lesson(
    [
      page(
        'The island loses its bridge',
        `A village council has five members. A storm takes the bridge, and two of them are stuck on the island. Both groups are alive, both hold a meeting, and neither knows what the other is up to.

This is a [[network partition]]. Nobody is dead. They just can’t talk.`,
        map('A:1.5:3|B:1.5:7|C:3.2:5|D:7.6:3|E:7.6:7', 'A>B|B>C|C>A|D>E|E>D'),
      ),
      page(
        'Why a majority is magic',
        `If both groups could make decisions, you’d have two different laws after the storm. So the council has a rule: no decision without three votes. Three of five is a [[majority]], and two groups can’t both have one.

No message is needed to work that out. Each side simply counts heads.`,
        dial(
          'Members on the island',
          [0, 5, 2],
          (n) =>
            `With {} on the island and ${5 - n} in the village, **${n >= 3 ? 'the island' : 'the village'}** may decide, and the other side has to wait.`,
        ),
      ),
    ],
    [
      page(
        'Odd numbers are better',
        `With four machines, a majority is three, so you can lose one. With five it’s still three, and you can lose two. The fourth machine cost money and gave you nothing.

That’s why you nearly always see groups of 3, 5 or 7.`,
        table(
          'Group,Majority,May fail/3 machines,2,1/4 machines,3,1/5 machines,3,2/6 machines,4,2/7 machines,4,3',
        ),
      ),
      page(
        'Split down the middle',
        `An even split is the worst case. With four machines and two on each side, *nobody* has a majority. Both sides are healthy, and the whole system stands still.

It gets interesting with two data centers. Whichever way you divide your five machines, one building has the majority. If that one burns down, the other can’t go on alone.`,
        python(
          `buildings = [3, 2]  # servers in each, try 2, 2, 1
total = sum(buildings)

weak = 0
for lost in buildings:
    left = total - lost
    works = left > total / 2
    print("lose", lost, "-> keep", left, "works" if works else "STUCK")
    weak += not works
print("any building may burn down" if weak == 0 else "one is critical")`,
          'Use three buildings: set the list to `[2, 2, 1]`.',
          'buildings = [3, 2] ~> buildings = [2, 2, 1]',
          'any building may burn down',
        ),
      ),
    ],
    [
      page(
        'After the storm',
        `When the bridge is repaired, the smaller group learns what was decided without them and catches up. They have nothing to argue about, because they couldn’t decide anything on their own.

That’s the payoff. The waiting was unpleasant, and the reunion is easy.`,
        steps(
          'The bridge breaks|The majority carries on|The minority waits|The bridge is back|The minority catches up',
        ),
      ),
    ],
    [
      '',
      'For every machine, count how many it can reach, itself included. Then compare that number with 2 for reading and with 4 for writing.',
    ],
    [
      'Only one side of a split can hold a majority, so both sides can never decide at once.',
      'The numbers you choose for reads and writes decide which side can do what during a split.',
    ],
    'Three out of five is a majority.|Four are left, and three are enough.|Two can’t reach three.|One vote is not enough.',
  ),
  lesson(
    [
      page(
        'The clerk with a dead phone line',
        `A clerk in a branch office gets a question: *Is my account still open?* Normally they’d call the head office. Today the line is dead.

They can say *yes, according to my list from this morning*. Or they can say *I can’t tell you right now*. What they can’t do is be certain *and* helpful.`,
        balance('Always answer', 'Always be right', 0),
      ),
      page(
        'What the theorem says',
        `The [[CAP theorem]] is this situation in formal clothes. When a network is cut, a system can’t be [[linearizable]] *and* [[available|availability]] at the same time. It has to give up one of them.

Notice the *when*. As long as the line works, the clerk just calls, and nobody has to give up anything.`,
        flip(
          'Line is up=The clerk calls. The customer gets a correct answer. No conflict.',
          'Line is down=The clerk has to choose: maybe wrong, or no answer.',
          lanes('Customer|Clerk|Head office', '0>1 Is it open?|1>2 Is it?|2>1 Yes|1>0 Yes'),
          lanes('Customer|Clerk|Head office', '0>1 Is it open?|1>2x Is it?|1 Now what?'),
        ),
      ),
    ],
    [
      page(
        '“Pick two” is a bad slogan',
        `People like to say *consistency, availability, partition tolerance: pick two*. But you can’t choose not to have partitions. Cables get cut whether you like it or not.

So there’s only one real choice, and it concerns the bad days: *what will you do when it happens?*`,
        tiles(
          '“We chose C and A”=Then what do you do when a cable breaks? You’ve only postponed the decision.|“We chose A”=You answer during a cut, and some answers will be old.|“We chose C”=During a cut, some users get an error. Nobody gets a wrong answer.',
        ),
      ),
      page(
        'You can choose for each thing',
        `A ticket shop has to be careful with the last seat. The page with the band photos can be as old as it likes. Both live in one product.

So don’t label a whole company *CP* or *AP*. Look at one kind of request at a time.`,
        table(
          'Request,What to do during a cut/The last seat,Refuse or wait/A band photo,Show the old one/A like,Take it and count later',
        ),
      ),
    ],
    [
      page(
        'On normal days there’s a price, too',
        `CAP only talks about the cut. But the other 364 days matter as well. Even with a perfect network, certainty costs a trip to other machines, and an answer from memory doesn’t.

So the everyday version of the question is *correct or quick?*`,
        lengths(
          'From memory:1|Majority nearby:4|Majority far away:120',
          'ms',
          'Nothing is broken here. Certainty simply takes a detour.',
        ),
      ),
    ],
    [
      '',
      'The replica can’t know whether something new exists. Which reactions avoid claiming something it isn’t sure of?',
    ],
    [
      'During a partition, a server gives up either certainty or a proper answer.',
      'Refusing or waiting keeps the promise of correctness, at the cost of availability.',
    ],
    'It answers, and the answer may be wrong.|It says no, so nobody is served.|It stays silent for as long as it takes.',
  ),
  lesson(
    [
      page(
        'Leave it with the neighbor',
        `The delivery service rings, and you’re not home. Instead of taking the package back, they leave it with the neighbor and put a note on your door.

That’s friendly. The package isn’t lost, and the driver has finished their job. But if someone looks for it in *your* apartment, they won’t find it.`,
        lanes('Driver|You|Neighbor', '0>1x Package|0>2 Package|2 Keeps it|2>1 Here you go'),
      ),
      page(
        'Accept now, sort it out later',
        `A [[sloppy quorum]] does the same. If the machines that should store a write can’t be reached, others step in. The write counts as done.

It keeps the shop open during a failure. For a shopping cart, that’s exactly right: *add to cart* should always work.`,
        compare(
          'Strict=Only the three owners count. Two are down, so the write fails.',
          'Sloppy=Two neighbors step in. The write succeeds.',
          strip('A ok|B down|C down|D|E', [0], 'owner|owner|owner||'),
          strip('A ok|B down|C down|D ok|E ok', [0, 3, 4], 'owner|owner|owner|stand-in|stand-in'),
        ),
      ),
    ],
    [
      page(
        'The arithmetic stops working',
        `Two groups of chairs in the same room have to overlap. But now some people are sitting in another room. W + R may be larger than N, and the reader still finds only old copies.

So with a sloppy quorum, the famous rule is a hope and not a guarantee, until everything is back in its place.`,
        python(
          `wrote_to = {"D", "E"}  # stand-ins, try "A", "C"
read_from = {"A", "B"}

print("W + R =", len(wrote_to) + len(read_from), "and N = 3")
# The sum only helps if both use the same three machines.
print("they meet at:", sorted(wrote_to & read_from) or "nobody")`,
          'Write to the usual machines: set `wrote_to` to `{"A", "C"}`.',
          'wrote_to = {"D", "E"} ~> wrote_to = {"A", "C"}',
          "they meet at: ['A']",
        ),
      ),
      page(
        'The note on the door',
        `How does the package get home? The stand-in keeps a hint: *this belongs to B*. It checks now and then whether B is back, hands over the data and deletes its own copy. This is [[hinted handoff]].

The hints don’t live forever. If B is gone for days, the background comparison from the last lessons has to finish the job.`,
        story(
          'Store=D takes the write, with a hint that says “for B”.|Wait=D checks every few seconds whether B is back.|Hand over=B answers, so D sends it the write.|Clean up=B confirms, and D deletes its copy and the hint.',
        ),
      ),
    ],
    [],
    [
      'The rule about overlap assumes a fixed group of machines. Compare who stored this write with who is asked by the reader.',
      'A hint is a note about who the data was meant for. Which machines are holding something that belongs to somebody else?',
    ],
    [
      'The overlap rule fails if writes go to machines that the reader doesn’t ask.',
      'A stand-in passes on what it stored as soon as the real owner is back.',
    ],
  ),
  lesson(
    [
      page(
        'Seen, then gone',
        `A write is on its way to three copies, and so far it has reached one. You read and happen to meet that copy, so you see the new value. A moment later, your friend reads and meets the two others. They see the *old* value.

Both of you asked two copies out of three. Both followed the rule. And still, time has run backward.`,
        strip('v2|v1|v1', [0], 'you|you, friend|friend'),
      ),
      page(
        'What the rule really promises',
        `W + R > N promises that you’ll meet every write that’s *finished*. It says nothing about writes that are still on their way. They may show up, disappear and show up again.

It’s a subtle gap. Many people believe that overlapping quorums make a system [[linearizable]]. On their own, they don’t.`,
        choose('finished|unfinished', [
          'If the write is {}, every read of two copies finds it. **Guaranteed.**',
          'If the write is {}, one read may find it and the next may not. **No promise.**',
        ]),
      ),
    ],
    [
      page(
        'The polite reader',
        `Here’s how to close the gap. Before you return a new value, make sure that others can find it too. Store it on a quorum yourself, *then* answer. This is called a [[write back]].

It turns the reader into a helper. Once you’ve told somebody about v2, nobody can meet only v1 again.`,
        walk(
          'Ask=Read two copies: v2 and v1.|Pick=v2 is newer.|Write back=Send v2 to the copy that had v1. Now two of three have it.|Answer=Only now do you return v2.',
          (i) =>
            strip(i < 2 ? 'v2|v1|v1' : 'v2|v2|v1', i < 2 ? [0, 1] : [0, 1], 'asked|asked|not asked'),
        ),
      ),
      page(
        'Reading becomes more expensive',
        `Reads now take two trips and not one. If all the copies agree already, you can skip the second trip, and that’s usually the case.

So the cost depends on how often a read runs into a write that’s still on its way.`,
        dial(
          'Reads that meet an unfinished write, in %',
          [0, 50, 5, 5],
          (n) => `With {}%, the average read takes **${fmt(10 + n / 10)} ms**, if one trip takes 10 ms.`,
        ),
      ),
    ],
    [
      page(
        'And two writers at once?',
        `The write-back trick works nicely for one writer whose versions go up. With several writers, two of them may pick the same number, and you’re back to conflicts.

If *many* machines have to agree on *one* order of changes, you need a stronger tool. It’s called [[consensus]], and it’s next.`,
        labels(
          'stack',
          'Any copy=Fast, and possibly old.|Overlapping quorums=Finds every finished write.|With write back=One writer, and never backward.|Consensus=Many writers, one agreed order.',
        ),
      ),
    ],
    [
      'Follow the two reads in order. The first one saw the new value. Is there a contract that forbids the second one to see the old value?',
      'The reader has to find the newest version first, then make sure that a quorum has it, and only then may it answer.',
    ],
    [
      'Even when reads and writes overlap, an unfinished write can appear and vanish again.',
      'If the reader stores the newest value on a quorum before it returns, later readers can’t miss it.',
    ],
  ),
  lesson(
    [
      page(
        'Two forces pulling',
        `Large quorums overlap comfortably. But every member you require is a member that mustn’t be missing. Small ones are forgiving, and at some point they no longer meet.

Somewhere in the middle, both work. For equal reads and writes, it’s always just above half.`,
        dial(
          'Replies needed, out of 7',
          [1, 7, 4],
          (n) =>
            `If reads and writes both need {}, ${2 * n > 7 ? 'they **overlap**' : 'they **may miss** each other'}, and **${7 - n}** machines may fail.`,
        ),
      ),
      page(
        'How many machines do you want?',
        `More machines survive more failures, and they cost more and answer more slowly. For most services, five is the sweet spot. You can take one down for maintenance, and *another* may crash at the same time.

With three, a crash during maintenance means that you’re down.`,
        table(
          'Machines,May fail,Typical use/3,1,Small services/5,2,Most production systems/7,3,When it must never stop',
        ),
      ),
    ],
    [
      page(
        'Failures like company',
        `All this arithmetic assumes that machines fail *independently*. In real life, they share things: a power supply, a switch, a building, a bad software update.

Five machines in one rack are one machine with five screens.`,
        python(
          `servers = 5
at_once = 5  # servers that get the update together, try 1

# The update has a bug, and every server that gets it crashes.
running = servers - at_once
print("still running:", running)
print("fine" if running > servers / 2 else "everything is down")`,
          'Update one at a time: set `at_once` to `1`.',
          'at_once = 5 ~> at_once = 1',
          'still running: 4',
        ),
      ),
      page(
        'Put it to the test',
        `Before you trust your setup, walk through the bad days. This one has five copies, and both reads and writes need three. Switch copies off by tapping them, and after each one, ask two questions: can we still read, and can we still write?

With two copies gone, everything still works. The third one stops it all. You've lost no data at that point. The system just refuses to answer, because it can't be sure anymore.`,
        sim(
          'quorum',
          { n: 5, w: 3, r: 3 },
          'Find out how many copies can fail before a write fails, too.',
          'failed>=1',
        ),
      ),
    ],
    [],
    [
      'Bigger quorums overlap more, but they also need more servers to be alive. Find the size where both conditions hold.',
      'Two things have to hold: reads and writes must overlap, and as many machines as possible may be missing. Find the smallest R that still overlaps.',
    ],
    [
      'The right quorum is large enough to overlap and small enough to survive failures.',
      'The smallest read quorum that still overlaps leaves the most room for failures.',
    ],
  ),
]
