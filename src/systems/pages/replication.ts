import { python } from '../../run/model.ts'
import { bars, fmt } from '../../llm/model.ts'
import {
  balance,
  branch,
  choose,
  code,
  compare,
  dial,
  formula,
  labels,
  lanes,
  lengths,
  lesson,
  machine,
  note,
  page,
  ruler,
  sim,
  stack,
  story,
  strip,
  table,
  tiles,
  versus,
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
export const replication = [
  lesson(
    [
      page(
        'One menu, three branches',
        `A café has three branches. The owner changes the price of a cappuccino in the first one and emails the other two. Until somebody reads the email, there are two prices in town.

Data that’s stored in several places has the same problem. Each copy is called a [[replica]], and changing them all takes time.`,
        note('Cappuccino', 'Main street: $4.50|Station: $4.00|Airport: $4.00'),
      ),
      page(
        'Why have copies at all?',
        `One copy is easy to keep consistent, so why bother? Because one machine can break, can be too far away and can only answer so many people.

Copies solve all three. The price is that they can disagree.`,
        table(
          'Trouble,How a copy helps/A machine breaks,Another one has the data/You’re far away,A copy nearby answers faster/It’s crowded,Ten copies serve more readers',
        ),
      ),
    ],
    [
      page(
        'One of them is in charge',
        `If everyone could change every copy, you’d have conflicts all day. So most systems pick a [[leader]]. All changes go there first. It writes them into a [[log]], and each [[follower]] works through that log in the same order.

Everybody makes the same changes in the same sequence. In the end, they all arrive at the same state.`,
        branch('Leader{log~Follower;log~Follower;log~Follower}'),
      ),
      page(
        'To wait or not to wait',
        `When should the leader tell you *saved*? It could wait until the followers have it too. That’s [[synchronous]], and it’s safe and slow. Or it could tell you right away and copy later. That’s [[asynchronous]].

Many systems wait for *one* follower and let the rest catch up in their own time.`,
        choose(
          'nobody|one follower|all followers',
          [
            'The leader waits for {}: saved after **2 ms**. If the leader dies now, the change may be lost.',
            'The leader waits for {}: saved after **12 ms**. One machine may die without losing anything.',
            'The leader waits for {}: saved after **140 ms**, and one slow follower stops everyone.',
          ],
          (i) => bars('nobody|one|all', [2, 12, 140], 'Time until “saved”, in ms (example)', '', 140),
        ),
      ),
    ],
    [
      page(
        'How far behind?',
        `The distance between leader and follower is the [[replication lag]]. On a calm day it’s a few milliseconds. When there are a lot of writes, or the network is congested, it can grow to minutes.

A follower that applies fewer changes than arrive never catches up. It only falls further behind.`,
        dial(
          'Changes per second',
          [100, 1000, 600, 100],
          (n) =>
            `At {} changes a second, a follower that can apply 800 is ${n < 800 ? '**keeping up**' : n === 800 ? '**just** keeping up' : `**${((n - 800) * 60).toLocaleString('en-US')} changes** behind after a minute`}.`,
        ),
      ),
    ],
    [
      '',
      'One of the followers has caught up and one is paused. A machine serves what it has applied, not what others have.',
    ],
    [
      'After a leader confirms a write, its followers can still hold the old value for a while.',
      'Followers catch up one by one, so some can be current while others are still behind.',
    ],
    'It accepted the write itself.|Close by, but the copy hasn’t arrived yet.|The update is still crossing the ocean.',
  ),
  lesson(
    [
      page(
        'The letter on your desk',
        `A letter has arrived. It’s lying on your desk, unopened. Do you have the news? Your mailbox says yes. Your head says no.

A replica can be in the same position. The change has arrived and is stored in its [[log]], but the data that readers see hasn’t been touched yet.`,
        strip('v1|v2|v3|v4|v5', [3, 4], 'used|used|used|waiting|waiting'),
      ),
      page(
        'Why two steps?',
        `Writing something at the end of a log is very fast. Updating the data itself can take longer: finding the right row, changing an index, waiting for a reader to finish.

So the replica first makes sure that nothing can be lost, and says so. Then it gets to work.`,
        labels(
          'row',
          'Arrive=The change comes in over the network.|Store=It’s written at the end of the log. Now a crash can’t erase it.|Apply=The data itself is changed. From now on, readers see it.',
        ),
      ),
    ],
    [
      page(
        'Two numbers to watch',
        `A replica can tell you how far it has *received* and how far it has *applied*. They’re often the same. When they aren’t, only one of them answers the question *what will a reader see?*

If you check the wrong one, you’ll send a user to a replica that has the letter and hasn’t opened it.`,
        dial(
          'Applied up to',
          [40, 50, 44],
          (n) =>
            `This replica has received version 50 and applied version {}. A reader who needs version 47 ${n >= 47 ? 'is **fine** here' : 'must **go elsewhere** or wait'}.`,
        ),
      ),
      page(
        'What if it crashes now?',
        `Suppose the power fails while two changes are stored but not applied. Nothing is lost. After the restart, the replica reads its log, sees where it stopped, and carries on.

That’s the whole point of writing things down first. You’ll meet this idea again in databases and file systems.`,
        strip('v47|v48|v49|v50', [2, 3], 'applied|applied|stored|stored'),
      ),
    ],
    [],
    [
      '',
      'Follow the change from the leader to the reader. It has to travel and be stored before it can take effect, and only then can someone see it.',
    ],
    [
      'Readers see what a replica has applied, not everything it has received.',
      'An update passes through several stages, and it becomes visible only near the end.',
    ],
    'It hasn’t reached this machine.|Stored safely, but not yet in use.|Now it’s part of what readers see.',
  ),
  lesson(
    [
      page(
        'The neighbor always knows',
        `You want to know whether the bakery is open on Sunday. Your neighbor answers right away: *yes*. The bakery’s website takes a minute to load and says *closed since March*.

The quick answer was old. It was given in good faith, and it was wrong.`,
        lengths(
          'Neighbor:3|Website:60',
          'seconds',
          'Being first is a fact about distance. It has nothing to do with being right.',
        ),
      ),
      page(
        'Who picks the replica?',
        `Usually there’s a router between you and the copies. It keeps track of how fast each one responds and sends you to the best. For a cat video, that’s perfect.

For your bank balance, *fast* isn’t enough. The router would have to know what version you need.`,
        machine('Your read', 'Router', 'Berlin: 8 ms|Paris: 15 ms|Leader: 70 ms'),
      ),
    ],
    [
      page(
        'The same question, two answers',
        `Load a page twice, and the router may send you to two different copies. If one is behind, the page seems to jump back in time. Here, a write is done as soon as *one* copy has it, and a read asks only one as well.

The data is fine, and the write has really happened. You just asked somebody who hadn't heard the news yet. A moment later, the same question gets the right answer.`,
        sim(
          'quorum',
          { n: 3, w: 1, r: 1 },
          'Write once and read the old value. Then let the copies catch up and read again.',
          'old>=1 reads>=2 old<=1',
        ),
      ),
      page(
        'How old is too old?',
        `Not every read needs the newest value. The number of likes on a photo may be a minute old. The number of seats left on a plane shouldn’t be.

So don’t ask *is this system consistent?* Ask *what would go wrong if this particular answer were a bit old?*`,
        tiles(
          'Likes on a photo=A minute late is fine.|A username you’re registering=It has to be current, or two people get the same one.|Yesterday’s weather=It never changes, so any copy will do.',
        ),
      ),
    ],
    [
      page(
        'Mixing both',
        `A common compromise sends most reads to followers and only the sensitive ones to the leader. The leader then has time for writes, and the critical answers are still right.

It works well as long as people remember *which* reads are the sensitive ones.`,
        dial(
          'Reads sent to the leader, in %',
          [0, 100, 10, 10],
          (n) =>
            `With {}% of reads at the leader (70 ms) and the rest nearby (8 ms), the average read takes **${fmt((70 * n + 8 * (100 - n)) / 100)} ms**.`,
        ),
      ),
    ],
    [
      '',
      'Always take the copy that answers fastest, and don’t look at how new it is. The fastest one may change between the two reads.',
    ],
    [
      'The speed of an answer says nothing about how current it is.',
      'If you choose by speed alone, the value you see depends on the network.',
    ],
    'The newest, and also the slowest.|One version behind.|Fastest of all, and two versions behind.|Quick enough, and five versions behind.',
  ),
  lesson(
    [
      page(
        'Where did my change go?',
        `You fix a typo in your profile and press save. The page reloads, and the typo is back. You fix it again. Now it’s right, then it’s back again.

Nothing was lost. Your save went to the leader, and the page came from a follower that hadn’t heard of it yet. But it certainly *feels* broken.`,
        lanes('You|Leader|Follower', '0>1 Save: Anna|1>0 Saved|0>2 Show me|2>0 Ana (old)|1>2 Anna'),
      ),
      page(
        'A promise to one person',
        `Other people can wait a second for your new name. *You* can’t, because you know what you just did. So systems offer a smaller promise: [[read your writes]]. You always see your own latest change. Everybody else may see it a little later.

It’s a lot cheaper than keeping all the copies in step.`,
        choose('you|a stranger', [
          'Two seconds after your save, {} must see the **new** name.',
          'Two seconds after your save, {} may still see the **old** name.',
        ]),
      ),
    ],
    [
      page(
        'Three ways to keep it',
        `How do you make sure that a person sees their own change? You could always read from the leader. You could read from the leader only for a minute after a save. Or you could remember the version of the save.

The third is the most precise. It sends you to any copy that’s new enough.`,
        table(
          'Method,Weak spot/Always ask the leader,All the load in one place/The leader for a minute,Slow followers/Remember the version,The number has to travel',
        ),
      ),
      page(
        'On your phone and your laptop',
        `You save on your laptop and pick up your phone. Does the phone know that you just changed something? Only if that information travels with your *account* and not with the browser.

A [[session]] can be one tab or one person. It’s worth deciding which one you mean before you promise anything.`,
        python(
          `stored_in = "laptop cookie"  # try "account"
bookmark = {stored_in: 12}  # "I have already seen version 12"

def open_on(device):
    needed = bookmark.get(device + " cookie", bookmark.get("account", 0))
    # A copy at version 11 may answer if you don't ask for more.
    return "new name" if needed > 11 else "old name"

print("laptop shows:", open_on("laptop"))
print("phone shows:", open_on("phone"))`,
          'Keep it with the account: set `stored_in` to `"account"`.',
          'stored_in = "laptop cookie" ~> stored_in = "account"',
          'phone shows: new name',
        ),
      ),
    ],
    [],
    [
      'Someone saved a change, and their next page showed the old text. Name the promise that this person, in particular, was relying on.',
      'First drop every replica that’s older than your save. Then take the fastest of those that remain.',
    ],
    [
      'Read your writes is a promise to one person about their own changes, not to everyone.',
      'The right replica is the fastest among those that are new enough, not the fastest overall.',
    ],
  ),
  lesson(
    [
      page(
        'Your bookmark',
        `You’re reading a story that appears in episodes. You remember one number: *I’m at episode 12.* Any library that has episode 12 is good enough for you. One with 15 episodes is good too. One with 9 isn’t.

You don’t need to know anything else about the library. The number does all the work.`,
        ruler('9:Too old|12:You|15:Fine', ''),
      ),
      page(
        'A number that travels with you',
        `When you save something, the server replies with its version. Your app keeps that number and sends it along with every read. *Give me the profile, but at least version 12.*

This number is called a [[version floor]]. A copy below the floor has to pass you on or make you wait.`,
        lanes('App|Leader|Follower', '0>1 Save|1>0 Saved, v12|0>2 Read, at least v12|2>0 I have v14'),
      ),
    ],
    [
      page(
        'Higher is fine',
        `Why is version 15 okay if you asked for 12? Because the [[log]] is a sequence. Whoever has applied entry 15 has also applied 12, 13 and 14 on the way there. Your change is in there, even if somebody else has edited the text since.

Turn the floor up and watch the choice shrink.`,
        dial(
          'Version floor',
          [8, 16, 12],
          (n) =>
            `With a floor of {}, **${[9, 12, 13, 15].filter((v) => v >= n).length} of 4** followers can answer.`,
          (n) =>
            strip(
              'v9|v12|v13|v15',
              [9, 12, 13, 15].map((v, i) => (v >= n ? i : -1)).filter((i) => i >= 0),
              'Rome|Lima|Oslo|Cairo',
            ),
        ),
      ),
      page(
        'What if nobody has it yet?',
        `Right after a save, it may be that no follower is new enough. Then there are three things you can do, and none of them is free.

Most systems wait for a moment first. The missing version is usually only milliseconds away.`,
        story(
          'Try nearby=The nearest follower is at 11, and you need 12.|Wait a little=Give it 50 ms to catch up.|Ask the leader=Still at 11? Then go to the leader, even if it’s far away.|Admit it=If the leader can’t be reached either, say so.',
        ),
      ),
    ],
    [
      page(
        'One floor per thing',
        `A single number only makes sense if all changes run through a single log. If your data is spread over several leaders, version 12 in one of them has nothing to do with version 12 in another.

Then you carry a floor for each. It’s the same trick as with the vector clocks: *one number per source*.`,
        python(
          `floors = {"log A": 12, "log B": 90}
home = {"profile": "log A", "photo": "log B"}
wanted = "photo"  # try "profile"

log = home[wanted]
print(wanted, "lives in", log)
print("ask for version", "at least", floors[log])`,
          'Ask for the profile: set `wanted` to `"profile"`.',
          'wanted = "photo" ~> wanted = "profile"',
          'at least 12',
        ),
      ),
    ],
    [
      '',
      'A replica needs two things: a version that’s high enough and a connection that works. One without the other doesn’t help.',
    ],
    [
      'Any replica at or above your minimum is fine, because later versions contain the earlier ones.',
      'Being fresh enough and being reachable are two separate conditions, and you need both.',
    ],
    'One version short.|Exactly at the minimum, and that’s enough.|Newer than needed, so it includes everything.|Far too old.|One newer, so it’s fine.|Still two behind.',
  ),
  lesson(
    [
      page(
        'The vanishing comment',
        `You read a comment and think of a good reply. You refresh the page. The comment is gone. You refresh once more, and there it is.

This time, the change wasn’t yours. So *read your writes* wouldn’t have helped you. What you want is another promise: [[monotonic reads]]. *Time may stand still for me, but it may not run backward.*`,
        strip('v4|v7|v5|v7', [2], '1st|2nd|3rd|4th'),
      ),
      page(
        'Raise the bar as you go',
        `The method is the one you already know, with a small addition. After every read, compare the version you got with your floor. If it’s higher, that’s your new floor.

You never need to know what the newest version in the world is. You only need to know what *you’ve* seen.`,
        walk(
          'Start=You’ve seen nothing. Floor 0.|Read 1=Version 4. The floor is now 4.|Read 2=Version 7. The floor is now 7.|Read 3=A copy offers version 5. No thanks, ask another one.',
        ),
      ),
    ],
    [
      page(
        'The lazy solution',
        `You can also get this promise by always sending a user to the *same* copy. One copy never goes backward on its own.

That’s called a sticky session. It’s easy to build and works well, up to the day that copy breaks and the user is sent to one that’s behind.`,
        compare(
          'Copy is up=You always talk to Rome. Versions 4, 5, 7: never backward.',
          'Copy is down=Rome is gone. Lima answers with version 3.',
          strip('4|5|7', [], 'Rome|Rome|Rome'),
          strip('4|5|7|3', [3], 'Rome|Rome|Rome|Lima'),
        ),
      ),
      page(
        'What isn’t promised',
        `Monotonic reads don’t promise you the latest version. If you see version 4 for an hour while the world has moved on to 90, the promise is kept.

It’s a promise about *direction*. If you also care about age, you need a different one.`,
        strip('v4|v4|v4|v4', [], '9:00|12:00|15:00|18:00'),
      ),
    ],
    [
      page(
        'Two promises, one number',
        `A write gives you a version, and so does a read. Put both into the same floor. Then you’ll see your own changes and you’ll never go back, and it costs you a single number per log.

It’s a small trick with a big effect. Most of the “haunted” behavior in apps comes from not doing it.`,
        formula('new floor|=|max(old floor, version you just wrote or read)'),
      ),
    ],
    [
      '',
      'Take the fastest one that isn’t older than what you’ve already seen. Every answer may raise the bar for the next one.',
    ],
    [
      'Once you’ve seen a version, being shown an older one breaks the promise of monotonic reads.',
      'With monotonic reads, each answer raises the minimum for the next one.',
    ],
    'Nothing to compare with yet.|The same again, which is allowed.|A step forward.|Another step forward.|Back from 9 to 7.|Higher than 9, so it’s fine again.',
  ),
  lesson(
    [
      page(
        'The only person with the key',
        `The one colleague who knows the new door code is on a plane. You know last week’s code. Do you tell the visitor last week’s code, or do you tell them that they’ll have to wait?

Neither is comfortable. But only one of the two is a lie.`,
        balance('Give an answer', 'Give a true answer', 0),
      ),
      page(
        'What went missing with the leader',
        `The leader confirmed version 17 and then lost its connection. The followers have 16 and 15. The new version exists, but only in one place, and nobody can get there.

If you accept version 16 now, your own save has disappeared. If you insist on 17, you get nothing. There’s no third way.`,
        strip('Leader: 17|B: 16|C: 15', [0], 'unreachable|here|here'),
      ),
    ],
    [
      page(
        'Making a follower the leader',
        `If the leader stays away, somebody has to take over. That's a [[failover]]. These three servers can do it by themselves, and a later unit shows you how. The green one is in charge now. Tap it to crash it.

There's a pause in which nobody accepts writes, and then the work goes on. Whatever only the old leader had is lost, or at least in question. That's the real price of confirming early.`,
        sim(
          'raft',
          { nodes: 3, ready: true },
          'Crash the leader and keep the clock running until another server has taken over.',
          'leader=1 down>=1',
        ),
      ),
      page(
        'How much could you lose?',
        `With asynchronous copying, you can lose whatever is on its way when the leader dies. A short lag means a small loss.

If you can’t afford to lose anything, the leader has to wait for at least one follower before it says *saved*. You’ve seen what that costs.`,
        dial(
          'Lag in ms',
          '10|100|*1000|60000',
          (n) =>
            `At 500 changes per second and a lag of {} ms, a crash can cost you **${(n / 2).toLocaleString('en-US')} confirmed changes**.`,
        ),
      ),
    ],
    [
      page(
        'The leader who came back',
        `The old leader was never dead. Its cable was loose, and now it’s back, still believing that it’s in charge. For a moment, there are two leaders accepting writes.

This is one of the nastiest situations in the field. The cure is a number that goes up with every new leader, so that everyone can recognize the old one and ignore it. We’ll build that in the unit on consensus.`,
        versus(
          'Old leader: Thinks it’s in charge; Has the lost change',
          'New leader: Really is in charge; Has everything since',
        ),
      ),
    ],
    [
      'The leader is unreachable, and the others are a little behind. What would keep the promise that this session was given, even if it’s inconvenient?',
      'At first, nobody qualifies. Waiting is a move too, because a follower can still finish applying what it has already received.',
    ],
    [
      'If no reachable copy is new enough, the honest answer is to wait or to say no.',
      'Waiting helps when a follower has already received the missing change.',
    ],
  ),
  lesson(
    [
      page(
        'On the train',
        `You’re on a train with your phone. It connects to a server in one city, loses the signal and reconnects in another. In between, you’ve sent a message and read three.

You expect your messages to stay where they are. You don’t care which server you’re talking to, and you shouldn’t have to.`,
        story(
          'City A=You send a message. Version 20.|Tunnel=No connection. The phone remembers 20.|City B=The server there is at 18. Not good enough.|A second later=It has reached 21. Now it may answer, and your floor moves to 21.',
        ),
      ),
      page(
        'The whole method on one card',
        `There’s surprisingly little to it. Keep one number per log. Raise it when you write and when you read. Never accept less.

What you *do* when nobody qualifies is a decision about your product. A chat app might show the old messages with a small spinner. A bank might not.`,
        code(
          'def read(floor):\n    for r in by_speed(replicas):\n        if r.applied >= floor:\n            return r.value, r.applied\n    raise NotFreshEnough',
          [2],
          'Pick the fastest copy that qualifies',
        ),
      ),
    ],
    [
      page(
        'How strict should you be?',
        `A stricter promise means fewer copies that can answer, and so a longer wait. A looser one is faster and sometimes confusing.

Here’s an example with four copies. Move the floor and see what a read costs.`,
        dial(
          'Version floor',
          [18, 23, 20],
          (n) => {
            const c = [
              [18, 6],
              [20, 11],
              [21, 19],
              [23, 80],
            ].find((r) => r[0] >= n)!
            return `With a floor of {}, the fastest copy that qualifies is at version ${c[0]} and answers in **${c[1]} ms**.`
          },
          (n) =>
            strip(
              'v18|v20|v21|v23',
              [18, 20, 21, 23].map((v, i) => (v >= n ? i : -1)).filter((i) => i >= 0),
              '6 ms|11 ms|19 ms|80 ms',
            ),
        ),
      ),
      page(
        'Small promises go a long way',
        `Notice what we haven’t done. We never forced all the copies to agree. We only made sure that each person sees a story that makes sense *to them*.

For most apps, that’s enough. For some it isn’t. If two people can act on the same thing at the same time, you need promises between *people*, and those are the subject of the next unit.`,
        stack('Any answer|Never backward|My own changes|Everyone sees the same'),
      ),
    ],
    [],
    [
      'The session has written something, and it has read something. Whatever number it carries has to protect both of these.',
      'Before each read, ask which copies are at your floor or above. After each answer and after your own save, move the floor up.',
    ],
    [
      'One number, the highest version written or read, is enough for both promises.',
      'Your own save raises the floor at once, and that can leave nobody able to answer for a while.',
    ],
  ),
]
