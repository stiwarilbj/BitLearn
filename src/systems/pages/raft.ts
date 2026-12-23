import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  branch,
  choose,
  compare,
  dial,
  lanes,
  lengths,
  lesson,
  machine,
  map,
  page,
  sim,
  stack,
  story,
  strip,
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
export const raft = [
  lesson(
    [
      page(
        'Who’s in charge?',
        `Five machines are supposed to keep the same list of changes. If everyone adds things as they please, five different lists come out. So they choose a leader, and the leader decides the order.

But leaders crash. The rest have to notice, agree on a new one, and never end up with two. Getting this right is called [[consensus]], and [[Raft]] is one of the clearest ways to do it.`,
        branch('Leader{Follower;Follower;Follower;Follower}'),
      ),
      page(
        'Every leader has a number',
        `Raft divides time into [[terms|term]]: 1, 2, 3 and so on. Each has *at most one* leader. Every message carries the term of its sender.

That settles most arguments at once. If you get a message with a lower number than yours, it’s from the past. If the number is higher, *you* are from the past, and you step back.`,
        choose('5|7|9', [
          'You’re in term 7, and a message says term {}. **Reject it.** The sender is out of date.',
          'You’re in term 7, and a message says term {}. **Fine**, same period.',
          'You’re in term 7, and a message says term {}. **Move to 9** and become a follower.',
        ]),
      ),
    ],
    [
      page(
        'Silence starts an election',
        `As long as the leader sends [[heartbeats|heartbeat]], everyone is content. Each follower has a timer that starts over with every heartbeat. If the timer runs out, the follower assumes that the leader is gone and becomes a [[candidate]].

It might be wrong. That’s all right. An unnecessary election costs a few hundred milliseconds and breaks nothing.`,
        strip('beat|beat|beat|-|-|timer', [5], '50 ms|100 ms|150 ms|200 ms|250 ms|300 ms'),
      ),
      page(
        'How long to wait',
        `The [[election timeout]] is a compromise. If it’s too short, a small hiccup triggers an election. If it’s too long, everyone sits around after a crash.

It should be clearly longer than the time a message takes. In one building, 150 to 300 ms is common.`,
        dial(
          'Election timeout in ms',
          '20|*200|1000|10000',
          (n) =>
            `With {} ms, the cluster ${n === 20 ? 'holds **elections all the time**, for no good reason' : n === 200 ? 'recovers **in well under a second**' : n === 1000 ? 'stands still for **a good second** after a crash' : 'stands still for **ten seconds** after a crash'}.`,
        ),
      ),
    ],
    [
      page(
        'Three roles and how they change',
        `A Raft server is always one of three things. It starts as a follower. If it hears from nobody until its blue ring runs out, it becomes a candidate and asks for votes. With a majority, it's the leader.

From every role there's a way back to follower. All it takes is a message with a higher term. That's why a leader who was away for a while steps down as soon as it hears the others talk.`,
        sim(
          'raft',
          { nodes: 5 },
          'Go step by step until one of the five has become the leader.',
          'leader=1',
        ),
      ),
    ],
    [
      '',
      'The follower needs a reason to start, then a new term, then votes. A leader’s first act is to tell everyone about it.',
    ],
    [
      'An election starts with a missing heartbeat and always opens a new term.',
      'A candidate leads only after a majority has voted for it.',
    ],
    'Silence is what sets it off.|A new election needs a new number.|Its own vote is the first one.|One vote isn’t a majority of the cluster.',
  ),
  lesson(
    [
      page(
        'One ballot each',
        `In an ordinary election, the important rule isn’t complicated: nobody votes twice. If some people could, two candidates could both claim more than half.

Raft uses the same rule per term. One server, one vote. Two candidates would each need three of five, and there are only five votes.`,
        waffle('Votes for A:3|Votes for B:2'),
      ),
      page(
        'Write it down before you say it',
        `Machines can forget. Suppose a server votes for A, crashes, restarts, and has no idea. Then B asks. Without a record, it would happily vote again.

So the vote goes to disk *before* the reply goes out. It’s slower by a few milliseconds, and it’s what keeps the whole thing honest.`,
        compare(
          'Only in memory=Voted for A, restarted, voted for B. Two leaders are possible.',
          'On disk first=Voted for A, restarted, still knows it. B gets a no.',
          lanes('A|Server|B', '0>1 Vote for me?|1>0 Yes|1 Restarts|2>1 Vote for me?|1>2 Yes'),
          lanes('A|Server|B', '0>1 Vote for me?|1>0 Yes|1 Restarts|2>1 Vote for me?|1>2 No'),
        ),
      ),
    ],
    [
      page(
        'What’s saved to disk?',
        `Not much, and it’s worth remembering. Three things have to survive a restart: the current term, the vote in this term, and the log.

Everything else can be worked out again. The fewer things you have to save, the fewer ways there are to get it wrong.`,
        stack('Current term|Vote in this term|Log'),
      ),
      page(
        'Saying no is useful',
        `A refusal isn’t wasted. It carries the voter’s term. A candidate who’s behind learns that its time is over and stops bothering people.

Follow a server that was away for a while and comes back with old ideas.`,
        story(
          'Return=Server D was offline. It still believes it’s term 4.|Ask=“Vote for me in term 5!”|Refuse=The others are in term 8 and say so.|Learn=D moves to term 8 and becomes a quiet follower.',
        ),
      ),
    ],
    [],
    [
      '',
      'A vote goes to B if the voter hasn’t given its term 9 vote to somebody else and isn’t already in a later term.',
    ],
    [
      'A vote is final for its term, even after a restart.',
      'A server may repeat its vote or move up to a new term, but it never votes twice.',
    ],
    'The same vote again changes nothing.|That vote is already taken.|Term 3 is over.|A new term means a new vote.',
  ),
  lesson(
    [
      page(
        'Don’t elect someone who missed the meeting',
        `A leader’s log becomes everybody’s log. So if you elect someone who’s missing decisions that were already final, those decisions are gone.

That’s why voters look at more than politeness. Before saying yes, each one asks: *is your log at least as up to date as mine?*`,
        versus(
          'Good candidate: Has everything I have; Maybe more',
          'Bad candidate: Is missing something that I have',
        ),
      ),
      page(
        'What “up to date” means',
        `You’d think that the longer log is better. It isn’t. A server that was cut off may have collected a lot of entries that nobody else ever accepted.

So look at the *term* of the last entry first. A later term means that the server took part more recently. Only if the terms are equal does the length decide.`,
        choose('term 3, 90 entries|term 5, 41 entries|term 5, 44 entries', [
          'Your log ends in term 5 with 42 entries. A candidate with {}: **no**, it’s from an older term.',
          'Your log ends in term 5 with 42 entries. A candidate with {}: **no**, one entry short.',
          'Your log ends in term 5 with 42 entries. A candidate with {}: **yes**.',
        ]),
      ),
    ],
    [
      page(
        'Why this is enough',
        `Here’s the elegant part. A final entry is stored on a majority. To win, a candidate needs votes from a majority. Two majorities share at least one member.

So at least one voter *has* the entry, and that voter will refuse anybody who doesn’t.`,
        walk(
          'Final=Entry 42 is stored on A, B and C.|Candidate=E doesn’t have it and asks for votes.|Count=E can get its own vote and D’s. That’s two.|Blocked=A, B and C all refuse. E can’t win, and entry 42 is safe.',
          (i) => strip('A: 42|B: 42|C: 42|D|E', [[0, 1, 2], [4], [3, 4], [0, 1, 2]][i]),
        ),
      ),
      page(
        'No entry ever flows backward',
        `In Raft, entries only travel from the leader to the followers. A new leader never has to collect missing pieces from others, because the election has already made sure that nothing is missing.

Other protocols choose a leader first and let it catch up afterward. Raft’s way is easier to understand, and that was the goal of its authors.`,
        python(
          `voter = (5, 40)  # (last term, length)
candidates = {"short log": (5, 41), "long log": (4, 90)}

for name, log in candidates.items():
    print(name, "wins the vote" if log >= voter else "gets a no")`,
          'Give the second candidate the newer entry: change its `4` to `6`.',
          '"long log": (4, 90) ~> "long log": (6, 90)',
          'long log wins the vote',
        ),
      ),
    ],
    [],
    [
      '',
      'Compare each log’s last entry with (6, 8): first the term, and only if that’s equal, the length.',
    ],
    [
      'The term of the last entry counts first, and length matters only in a tie.',
      'A log is good enough if it ends in a later term, or in the same term and at least as far along.',
    ],
    'The latest term at the end wins.|Same term as the next one, but longer.|Same term, two entries shorter.|Very long, and from a term long ago.',
  ),
  lesson(
    [
      page(
        'Both reach for the door',
        `Two people walk up to a door at the same time. Both stop. Both say *after you*. Both start walking again. If they keep the same rhythm, this can go on for a while.

Elections can get stuck in the same way. Two followers wake up at the same moment, both ask for votes, and each gets half.`,
        lanes('A|Voters|B', '0>1 Vote for me|2>1 Vote for me|1>0 2 votes|1>2 2 votes'),
      ),
      page(
        'A bit of chance helps',
        `The cure is the same as with the retries. Each server picks a *random* election timeout, say between 150 and 300 ms. Usually, one of them wakes up clearly before the others and has collected its votes before anyone else is awake.

If there’s a tie anyway, everyone draws a new random number and tries again.`,
        dial(
          'Head start in ms',
          '1|5|*30|100',
          (n) =>
            `A message takes about 10 ms. With a head start of {} ms, the first candidate ${n < 10 ? 'may well end up in **a tie**' : '**wins** before the second one wakes up'}.`,
        ),
      ),
    ],
    [
      page(
        'A term may be empty',
        `What happens to term 8 if nobody wins? Nothing. It stays without a leader forever, and term 9 begins. The numbers have a gap in their history, and that doesn’t bother anyone.

The promise is *at most one* leader per term. None at all is allowed.`,
        strip('Ana|Ana|-|Ben|-|Cleo', [2, 4], 'term 5|term 6|term 7|term 8|term 9|term 10'),
      ),
      page(
        'Can it go on forever?',
        `In theory, yes. If you’re unlucky every single time, no leader is ever elected. In practice, the chance shrinks so fast that you’ll never see it.

It’s a deep result, by the way. In a network with unlimited delays, no protocol can promise to *always* decide in time. Raft promises that it will never decide *wrongly*, and it’s very likely to be quick.`,
        dial(
          'Elections in a row',
          [1, 10, 1],
          (n) =>
            `If 1 in 5 elections ends in a tie, the chance of {} ${n === 1 ? 'tie' : 'ties in a row'} is **${n < 5 ? fmt(100 * 0.2 ** n) + '%' : 'about 1 in ' + Math.round(5 ** n).toLocaleString('en-US')}**.`,
        ),
      ),
    ],
    [
      page(
        'Meanwhile, nobody writes',
        `While there’s no leader, no change can be accepted. Clients wait or get an error. That’s the unavailability that CAP talks about, and here it usually lasts for a fraction of a second.

For the clients, it looks like one slow request now and then. If they retry with the same ID, they won’t notice more than that.`,
        lengths(
          'Normal write:5|During an election:350',
          'ms',
          'One slow moment in return for never having two leaders.',
        ),
      ),
    ],
    [
      'Count the votes and compare them with what’s needed for a majority of four. If nobody has enough, the term simply ends without a leader.',
      'More than half of seven are needed, and the candidate’s own vote counts as one of them.',
    ],
    [
      'If nobody gets a majority, a new election with a new term sorts it out.',
      'A majority is more than half, and any two majorities share a member.',
    ],
  ),
  lesson(
    [
      page(
        'Continuing a story together',
        `You and a friend are writing a story by letter. You send page 12. Your friend checks: *does my page 11 end the way yours does?* If not, page 12 would make no sense.

Raft does this with every message. The leader doesn’t just send entry 12. It also says what entry 11 should look like.`,
        strip('9|10|11|12', [2, 3], 'same|same|check|new'),
      ),
      page(
        'The check in detail',
        `Each [[log entry]] has a position and the term in which it was written. An [[AppendEntries]] message contains the new entries plus the position and term of the entry *right before* them.

If that one matches, everything before it matches as well. That sounds like a leap, but it follows: the same check was made for every earlier entry.`,
        machine('Before: 11, term 3|New: 12, term 3', 'Follower', 'Matches? Add 12|Doesn’t? Refuse'),
      ),
    ],
    [
      page(
        'When the logs differ',
        `Sometimes a follower has entries that never became final, left over from an old leader. They have to go. The leader tries one position earlier each time, until the follower says *yes, that one I have*.

Then the follower deletes everything after it and takes the leader’s version.`,
        walk(
          'Refuse=“Before it: 5, term 3.” The follower has term 2 there. No.|Step back=“Before it: 4, term 2.” Yes, that matches.|Replace=The follower deletes its own entry 5 and takes the leader’s.|Extend=Entry 6 follows. The logs are equal again.',
          (i) =>
            strip(
              ['1|1|2|2|2', '1|1|2|2|2', '1|1|2|2|3', '1|1|2|2|3|3'][i],
              [[4], [3], [4], [5]][i],
              ['1|2|3|4|5', '1|2|3|4|5', '1|2|3|4|5', '1|2|3|4|5|6'][i],
            ),
        ),
      ),
      page(
        'Isn’t deleting dangerous?',
        `It looks alarming: a server throws away stored entries. But think about which entries those are. If they had been final, a majority would have them, and then *this leader* would have them too. It wouldn’t have been elected otherwise.

So whatever is deleted was never promised to anyone.`,
        python(
          `servers = 5
stored_on = 2  # try 3

final = stored_on > servers / 2
print("the client heard:", "saved" if final else "nothing yet")
# The next leader is always elected by a majority.
if final:
    print("one of its voters has the entry, so it can't be lost")
else:
    print("it may be deleted, and nobody was promised anything")`,
          'Store it on more servers first: set `stored_on` to `3`.',
          'stored_on = 2 ~> stored_on = 3',
          'the client heard: saved',
        ),
      ),
    ],
    [
      page(
        'The same log, the same state',
        `Why all this effort for a list? Because every server feeds the list into the same program. Same start, same commands, same order: same result. This is called a replicated [[state machine]].

Agree on the log, and everything else follows by itself.`,
        machine('x = 3|y = x + 1|x = 9', 'Same program', 'x is 9|y is 4'),
      ),
    ],
    [
      'The leader names the entry that should come just before the new one. Compare it with what the follower really has there.',
      'The leader goes back one step at a time until both logs agree. From there on, everything is replaced and then extended.',
    ],
    [
      'A follower accepts new entries only if the one before them matches.',
      'The leader finds the last matching point and overwrites everything after it.',
    ],
  ),
  lesson(
    [
      page(
        'From written to final',
        `A leader gets a change and writes it into its own log. Is it safe now? No. If the leader dies in the next second, the change dies with it.

It becomes safe when enough others have it. That moment is called [[commit]]. Before it, the change is a plan. After it, it’s a fact.`,
        strip('1|2|3|4|5', [3, 4], 'final|final|final|plan|plan'),
      ),
      page(
        'Watch an entry become final',
        `The leader sends the entry to everyone at once and counts the replies. Its own copy is number one. As soon as it has a majority, it applies the change and tells the client.

The last two can take their time. Crash one or two servers and try it again. As long as three of the five are alive, it works, and the leader doesn't even have to know who is missing.`,
        sim(
          'raft',
          { nodes: 5, ready: true },
          'Send two commands and watch both of them become final.',
          'saved>=2',
        ),
      ),
    ],
    [
      page(
        'How do the others find out?',
        `A follower stores the entry, but it can’t know how many others did. The leader tells them along with the next message: *by the way, everything up to 9 is final*.

So followers apply a change slightly later than the leader. You’ve seen the consequence in the unit on replication: a read from a follower may be a little behind.`,
        lanes('Client|Leader|Follower', '0>1 Save x|1>2 Entry 9|2>1 Stored|1>0 Saved|1>2 Final up to 9'),
      ),
      page(
        'The speed of the middle one',
        `How long does a commit take? As long as the reply that completes the majority. With five machines, that’s the second fastest follower. The slow ones don’t matter.

That’s useful if one machine is far away. It can be your insurance without slowing you down.`,
        choose('5 and 5 ms|5 and 80 ms|80 and 80 ms', [
          'Your two fastest followers answer in {}: a commit takes about **5 ms**.',
          'Your two fastest followers answer in {}: a commit takes about **80 ms**.',
          'Your two fastest followers answer in {}: a commit takes about **80 ms**, too. The slower of the two decides.',
        ]),
      ),
    ],
    [
      page(
        'Several at a time',
        `A trip to the others costs the same whether you send one change or a hundred. So leaders collect whatever arrives while they’re waiting and send it in one go.

Each change waits a little longer, and the system can handle a lot more of them.`,
        dial(
          'Changes per message',
          '1|10|*50|200',
          (n) =>
            `At 200 messages per second with {} ${n === 1 ? 'change' : 'changes'} each, the cluster handles **${(200 * n).toLocaleString('en-US')} changes** per second.`,
        ),
      ),
    ],
    [
      '',
      'Look for the machines that have reached entry 12 or gone past it. The leader’s own copy counts as well.',
    ],
    [
      'Once a majority has stored an entry of the current term, it’s final.',
      'A server that is at 12 or beyond has entry 12, because logs have no gaps.',
    ],
  ),
  lesson(
    [
      page(
        'An heir finds an unsigned letter',
        `You take over someone’s desk and find a letter they never sent. It may have been important. It may have been a draft they’d given up on. If you simply mail it, you might do something nobody wanted.

A new Raft leader is in the same position with entries from earlier terms. They’re in its log, and it can’t tell what happened to them.`,
        strip('term 2|term 2|term 4|term 7', [2], 'final|final|?|mine'),
      ),
      page(
        'Why a majority isn’t enough here',
        `This is the trickiest rule in Raft. An *old* entry can be on a majority and still be overwritten later. That can happen if another server has an entry with a higher term, wins the next election and pushes its own version through.

So for old entries, counting copies proves nothing.`,
        story(
          'Term 2=S1 leads, and stores its entry on S1 and S2. Then it crashes.|Term 3=S5 is elected and writes a different entry, only on itself. Then it crashes.|Term 4=S1 is back and copies its old entry to S3. Now a majority has it.|Danger=S1 crashes. S5 can still win with its entry from term 3, and it erases the old one everywhere.',
        ),
      ),
    ],
    [
      page(
        'The simple way out',
        `The rule: count only entries from your *own* term. As soon as one of those is on a majority, everything before it is final as well. No other server with an older last term can win after that.

The old letter becomes valid because you put your signature on the page after it.`,
        compare(
          'Count the old entry=It’s on three servers, and it could still disappear.',
          'Commit a new one after it=Term 4 is on three servers. Now S5 can’t win anymore, and both entries are safe.',
          strip('term 2|-', [0]),
          strip('term 2|term 4', [0, 1]),
        ),
      ),
      page(
        'An entry about nothing',
        `What if no client sends anything? Then the leader has nothing of its own to commit, and the old entries stay in limbo. So a new leader starts by writing a [[no-op]], an entry that changes nothing.

It costs one round of messages and brings certainty.`,
        python(
          `next_client_in = 180  # seconds until someone writes, try 1
empty_entry_takes = 1

# Without an empty entry, the leader has to wait for a client.
print("without it: known after", next_client_in, "s")
print("with it:    known after", empty_entry_takes, "s")`,
          'Let a client write quickly: set `next_client_in` to `1`.',
          'next_client_in = 180 ~> next_client_in = 1',
          'without it: known after 1 s',
        ),
      ),
    ],
    [],
    [
      'This entry comes from an earlier term. A majority has it, and still there’s a rule about which entries a leader may count.',
      'The new leader first writes something of its own, waits for a majority, and only then treats everything before it as final.',
    ],
    [
      'A leader may count copies only for entries from its own term, and older ones become final along with them.',
      'A new leader commits an empty entry of its own to make the older ones final.',
    ],
  ),
  lesson(
    [
      page(
        'The king without a country',
        `The network splits, and the old leader ends up on the small side with one follower. It doesn’t know that anything has changed. It still gets requests, writes them into its log and asks for confirmation.

One follower confirms. That makes two of five. It waits for a third voice that never comes.`,
        map('Old leader:2:7|B:2:3|C:6.5:8|D:8.6:5|E:6.5:2', 'Old leader>B|C>D|D>E|E>C'),
      ),
      page(
        'Life goes on elsewhere',
        `Cut the network, and the leader ends up on the smaller side. The other three hear no heartbeats. One of them stands for election in a new [[term]] and wins with three votes. From now on, there are *two* machines that call themselves leader.

That's not a disaster. Send a command and see where it becomes final. The old leader can only reach one other server, and two copies aren't a majority. Repair the network, and it steps down right away.`,
        sim(
          'raft',
          { nodes: 5, ready: true },
          'Cut the network and wait until there are two leaders.',
          'leaders>=2',
        ),
      ),
    ],
    [
      page(
        'One danger remains: reading',
        `Writes are safe. But what if somebody *reads* from the old leader? It would answer with old data and full confidence, because it thinks it’s in charge.

So before answering a strict read, a leader checks with a majority that it’s still the leader. The lonely king finds out that nobody is listening.`,
        compare(
          'Answers right away=The old leader returns a value that has been replaced long ago.',
          'Checks first=It asks for a majority, gets one reply and refuses to answer.',
        ),
      ),
      page(
        'The reunion',
        `The network heals. The old leader sends a heartbeat for term 4. The others reply that it’s term 6. That single number is enough: it steps down, deletes what was never final, and copies what it missed.

There’s no negotiation and no merging. That’s the reward for having one order for everything.`,
        story(
          'Contact=“Term 4 here.” “It’s term 6.”|Step down=The old leader becomes a follower.|Clean up=Entries that never reached a majority are removed.|Catch up=The missing entries arrive. All five logs are equal.',
        ),
      ),
    ],
    [
      page(
        'What it’s good for',
        `You’ll rarely write Raft yourself. But it’s inside many systems you use: databases, cluster managers, services that hold locks and configuration.

They all sell the same thing: *a small, reliable list that everyone agrees on.* Big systems keep their most important decisions there and build everything else around it.`,
        stack('Your application|Locks, config, who leads|The agreed log|Raft', 3),
      ),
    ],
    [
      '',
      'The isolated side has two machines out of five. Go through each statement and ask whether it needs three.',
    ],
    [
      'Only what a majority has stored survives a split.',
      'A leader without a majority can still write to its own log, but it can’t make anything final.',
    ],
    'A majority has it, so it stays.|Three of five is a majority.|Two of five never made it final.',
  ),
]
