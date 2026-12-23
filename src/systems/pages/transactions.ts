import { python } from '../../run/model.ts'
import { fmt } from '../../llm/model.ts'
import {
  choose,
  code,
  compare,
  dial,
  labels,
  lanes,
  lesson,
  loop,
  note,
  page,
  stack,
  steps,
  story,
  strip,
  tiles,
  versus,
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
export const transactions = [
  lesson(
    [
      page(
        'The trade',
        `Two kids trade stickers. Each wants to get theirs first. If one lets go and the other doesn’t, there’ll be tears. What they want is a trade in which *both* change hands, or neither does.

A [[transaction]] is a trade like that. It groups several changes, and the outside world sees all of them or none.`,
        versus('Good endings: Both swapped; Nobody swapped', 'Bad endings: Only one swapped'),
      ),
      page(
        'Easy on one machine',
        `On a single database, this is a solved problem. The database writes all the changes into its log and then adds one final line: *committed*. If it crashes before that line, the changes are ignored after the restart. If it crashes after, they’re carried out.

One line, written in one go, decides everything.`,
        choose(
          'before|after',
          [
            'A crash {} the line “committed”: after the restart, **nothing** has happened.',
            'A crash {} the line “committed”: after the restart, **everything** has happened.',
          ],
          (i) => strip(i ? 'take 50|add 50|DONE|CRASH' : 'take 50|add 50|CRASH|-', [i ? 3 : 2]),
        ),
      ),
    ],
    [
      page(
        'Hard on two',
        `Now the two accounts are in different banks. There’s no common log, so there’s no single line that decides. Bank A can write *committed*, and at that very moment, bank B catches fire.

Each bank can only decide for itself. The challenge is getting two separate decisions to come out the same, every time.`,
        lanes('You|Bank A|Bank B', '0>1 Take 50|0>2 Add 50|1 Done|2 No space'),
      ),
      page(
        'What atomic doesn’t cover',
        `Atomic is about the *outcome*. It doesn’t say what others see in the meantime, or whether two transactions get in each other’s way. Those are separate promises, and databases sell them under separate names.

Many bugs come from assuming that one of them includes the others.`,
        tiles(
          'Atomic=All or nothing.|Isolated=Others don’t see half-finished work.|Durable=Once it’s confirmed, a crash can’t undo it.',
        ),
      ),
    ],
    [
      page(
        'Try not to need it',
        `The best transaction across machines is the one you don’t have. If you choose your [[shard key]] so that things that change together live together, one machine can handle it alone.

What’s left over needs a protocol. The most famous one is next, and it has a flaw you should know about.`,
        steps('Can it live on one machine?|Can it be done in small steps?|If not: two-phase commit'),
      ),
    ],
    [
      '',
      'There’s one decision for both bookings. Which outcomes would you accept as a traveler who needs both or neither?',
    ],
    [
      'Atomic means that you’ll see everything or nothing, and never half of it.',
      'One shared decision covers all the parts, so mixed results are impossible.',
    ],
    'Both halves happened.|Ann lost 50, and nobody got it.|Ben got 50 out of thin air.|Nothing happened, and that’s fine.',
  ),
  lesson(
    [
      page(
        '“Do you take…?”',
        `At a wedding, there are two rounds. First, each of them is asked. Then, after two yeses, one sentence makes it official. Nobody is half married in between.

[[two-phase commit]] works like that. In the first phase, a [[coordinator]] asks everyone *could you do this?* In the second, it announces the result.`,
        lanes('A|Coordinator|B', '1>0 Can you?|1>2 Can you?|0>1 Yes|2>1 Yes|1>0 Do it|1>2 Do it'),
      ),
      page(
        'A yes is a serious word',
        `When a [[participant]] says yes, it isn’t saying *sounds good*. It’s saying: *I’ve checked, I’ve saved everything I need, and I’ll be able to do it even if I crash and restart in between.* That state is called [[prepared]].

After a yes, it can’t change its mind. It has given its decision away.`,
        labels(
          'row',
          'Check=Is there enough money? Is the row free?|Lock=Nobody else may touch it for now.|Save=Write the planned change to disk.|Vote=Only now say yes.',
        ),
      ),
    ],
    [
      page(
        'Follow the money',
        `Here’s the transfer between two banks, step by step. Watch where the outcome becomes certain.

There’s exactly one moment. Before it, a crash means *abort*. After it, a crash only means *a bit later*.`,
        story(
          'Ask=The coordinator asks both banks to prepare.|Promise=Bank A locks $50. Bank B checks the account. Both save this and say yes.|Decide=The coordinator writes “commit” to its disk. This is the moment.|Finish=Both banks are told, make the change and release their locks.',
        ),
      ),
      page(
        'It takes two round trips',
        `Two phases mean two rounds of messages, and everybody has to write to disk along the way. All this time, the affected rows are locked. Others who want them have to wait.

Within one building, it’s bearable. Between continents, it’s painful.`,
        dial(
          'Round trip in ms',
          '1|*10|80|200',
          (n) =>
            `With {} ms per round trip, a transaction holds its locks for about **${n + 5} ms**, so one popular row allows at most **${Math.floor(1000 / (n + 5))}** transactions per second.`,
        ),
      ),
    ],
    [],
    [
      '',
      'A participant must be able to keep its word even after a crash. So what has to be on disk before the vote goes out?',
    ],
    [
      'The commit record on disk is the point after which a transaction can’t be called off.',
      'A yes is only honest if everything it promises has been saved first.',
    ],
    'First somebody has to ask.|A yes means that they can still do it after a crash.|From here on, the decision is final.|The result follows the decision.',
  ),
  lesson(
    [
      page(
        'Everyone or no one',
        `Five friends plan to rent a house. Four of them can pay their share. That’s 80%, a strong majority! But the house costs what it costs, and with one share missing the plan is dead.

Elections need *more than half*. Transactions need *everyone*. It’s easy to mix up, since both start by collecting votes.`,
        versus(
          'Consensus: Three of five is enough; Slow ones are ignored',
          'Two-phase commit: All of them are needed; One no ends it',
        ),
      ),
      page(
        'Every member adds risk',
        `Each participant has to be up, reachable and willing. The more you have, the more often one of them isn’t.

So a transaction across ten services isn’t twice as fragile as one across five. It’s fragile in ten places.`,
        dial(
          'Participants',
          [1, 20, 3],
          (n) =>
            `If each of {} ${n === 1 ? 'participant' : 'participants'} is ready 99% of the time, the whole transaction can succeed **${fmt(100 * 0.99 ** n)}%** of the time.`,
        ),
      ),
    ],
    [
      page(
        'What to do with silence',
        `No answer isn’t a no. But the coordinator can’t wait forever, because the others are holding locks. As long as nothing has been decided, it’s allowed to give up and say *abort*.

It’s the safe direction. Calling something off that hasn’t happened does no harm.`,
        lanes('A|Coordinator|B', '1>0 Can you?|1>2x Can you?|0>1 Yes|1 Gives up|1>0 Abort'),
      ),
      page(
        'Who may change their mind?',
        `Before voting, a participant is free. It can refuse for any reason. After a yes, it’s bound, and only the coordinator’s decision can free it.

Keep that asymmetry in mind. It’s the root of the problem we’ll meet in the lesson after next.`,
        python(
          `voted = True  # already said yes? try False
disk_is_full = True

if disk_is_full and not voted:
    print("free to say no, nobody relies on it yet")
elif disk_is_full:
    print("bound by the yes: the others may have finished already")`,
          'Look before the vote: set `voted` to `False`.',
          'voted = True ~> voted = False',
          'free to say no',
        ),
      ),
    ],
    [],
    ['', 'Look for an explicit no. A missing answer is a problem as well, but it isn’t a veto.'],
    [
      'A transaction needs a yes from everyone, so a single no or a long silence ends it.',
      'A veto is a clear no, and silence only means that you don’t know yet.',
    ],
    'Everyone is ready, so go ahead.|One no is enough.|You can’t count on someone who doesn’t answer.',
  ),
  lesson(
    [
      page(
        'Put it in writing',
        `A judge reaches a verdict, writes it down, signs it, and *then* reads it out. If they faint halfway through, somebody else can pick up the paper and finish the sentence.

If it had only been in their head, half the room would know the verdict and nobody could prove it.`,
        stack('Read out the verdict|Sign it|Reach it', 1),
      ),
      page(
        'The crash in the middle',
        `Suppose the coordinator decides *commit*, tells bank A and crashes. Bank A takes the money. After the restart, the coordinator remembers nothing. It sees an old transaction without a result and decides *abort*. Bank B never adds the money.

One line on disk makes the difference.`,
        compare(
          'Not saved=After the restart: abort. A has committed, B hasn’t. The money is gone.',
          'Saved first=After the restart: the record says commit. Tell B as well.',
          lanes('Bank A|Coordinator|Bank B', '1>0 Commit|1 Crash|1 No record|1>2 Abort'),
          lanes('Bank A|Coordinator|Bank B', '1 Saves “commit”|1>0 Commit|1 Crash|1>2 Commit'),
        ),
      ),
    ],
    [
      page(
        'Say it until they’ve heard it',
        `After the decision, the coordinator’s job is simple and stubborn. It repeats the result until every participant has confirmed it. Only then may it forget the transaction.

Participants may hear the same decision several times. That’s harmless, since carrying it out twice changes nothing. You know the word for that: [[idempotent]].`,
        story(
          'Tell=“Commit 88” goes to A, B and C.|Confirm=A and C reply. B is silent.|Repeat=“Commit 88” goes to B again, and again.|Forget=B confirms at last. Now the record can be deleted.',
        ),
      ),
      page(
        'Silence can mean something',
        `There’s a neat trick to save disk writes. If the coordinator finds *no record* of a transaction, it can safely assume *abort*, because a commit would have been written down.

So only commits need a record. Aborts are simply forgotten.`,
        choose('commit|nothing', [
          'A participant asks about transaction 88, and the record says {}. The answer is **commit**.',
          'A participant asks about transaction 88, and the record says {}. The answer is **abort**.',
        ]),
      ),
    ],
    [],
    [
      'Imagine the coordinator crashing right after it has told the first participant. What will it need after the restart?',
      'The votes come first, and the messages come last. What has to happen between them so that a restart can’t change the outcome?',
    ],
    [
      'A saved decision can be repeated after a crash, and a decision in memory can’t.',
      'The decision is written to disk before anyone hears about it.',
    ],
  ),
  lesson(
    [
      page(
        'Waiting by the phone',
        `You’ve promised to buy your friend’s car if their new job works out. You’ve set the money aside. Then your friend stops answering. Did it work out? You can’t spend the money, and you can’t buy the car.

You’re not free anymore, and you don’t know why nothing is happening.`,
        strip('Free|Promised|?', [1], 'before|now|later'),
      ),
      page(
        'Stuck in the middle',
        `This is the famous weakness of [[two-phase commit]]. A [[prepared]] participant that loses the coordinator can’t do anything. If it commits, the others may have aborted. If it aborts, the others may have committed.

And all this time, it holds its locks. Everyone who needs those rows waits too.`,
        versus(
          'Commit alone: Wrong if the decision was abort',
          'Abort alone: Wrong if the decision was commit',
        ),
      ),
    ],
    [
      page(
        'Can the others help?',
        `It can ask the other participants. If one of them knows the result, the problem is solved. If one of them hasn’t voted yet, they can agree to abort.

But if *all* of them are prepared and nobody knows, asking around doesn’t help. The only one who could know is gone.`,
        story(
          'Ask B=“Do you know how 88 ended?” B is prepared, too.|Ask C=C is prepared as well.|Think=The coordinator may have decided a millisecond before it crashed.|Wait=So they all wait for it to come back.',
        ),
      ),
      page(
        'Fix the single point',
        `The trouble comes from having *one* coordinator. So make it several machines that keep the decision in a replicated log. If one dies, another one takes over and knows the result.

That’s how many modern databases do it: two-phase commit between the shards, and [[Raft]] or a relative of it inside each one.`,
        compare(
          'One coordinator=It crashes. Everyone who’s prepared is stuck.',
          'A replicated coordinator=One machine crashes. Another reads the log and finishes the job.',
          strip('C down|A waits|B waits', [0, 1, 2]),
          strip('C1 down|C2|C3|A|B', [1, 2]),
        ),
      ),
    ],
    [
      page(
        'A person with a button',
        `Many databases let an administrator decide by hand: *commit this one*, *abort that one*. It frees the locks, and if the guess was wrong, the data no longer adds up.

It’s an emergency exit. You can use it, and an alarm should go off when you do.`,
        python(
          `looked_it_up = False  # try True
coordinator_wrote = "commit"
other_side = "commit"  # it already finished

decision = coordinator_wrote if looked_it_up else "abort"
print("you press:", decision)
if decision == other_side:
    print("the accounts still add up")
else:
    print("money is missing, nobody knows why")`,
          'Look it up first: set `looked_it_up` to `True`.',
          'looked_it_up = False ~> looked_it_up = True',
          'the accounts still add up',
        ),
      ),
    ],
    [
      'A has promised to go along with whatever is decided. Is there a way for it to be sure that no commit has been decided?',
      'Only something that tells you the *result* helps. A vote tells you what somebody was willing to do.',
    ],
    [
      'A prepared participant can’t decide alone, because the decision may already exist somewhere.',
      'Only a trustworthy record of the final decision can release a prepared participant.',
    ],
  ),
  lesson(
    [
      page(
        'Reading your own diary',
        `You wake up after a long illness and don’t remember the last few weeks. On your desk is your diary: *Sold the car to Ben. Told Ana. Must tell Cleo.* You don’t wonder whether to sell the car. You call Cleo.

A restart should work like that. No new decisions, only unfinished errands.`,
        note('Found on the desk', 'Decision: commit 88|A: confirmed|B: not yet|C: not yet'),
      ),
      page(
        'What does the log say?',
        `After a restart, every machine reads its own [[log]] and finds one of a few situations. Each has a clear next step.

Notice that nobody has to be clever. The rules were set before the crash.`,
        tiles(
          '“I committed”=Finish it if needed, and tell everybody who hasn’t confirmed.|“I voted yes, no result”=Ask the coordinator, and keep the locks.|“I never voted”=Feel free to abort.',
        ),
      ),
    ],
    [
      page(
        'Twice is normal',
        `Suppose B did commit, and only its confirmation got lost. After the restart, B hears *commit 88* again. It looks into its log, sees that 88 is done, and replies *confirmed* without doing anything.

If B didn’t check, the money would arrive twice. So participants have to remember finished transactions for a while.`,
        lanes(
          'Coordinator|B',
          '0>1 Commit 88|1 Done|1>0x Confirmed|0 Restarts|0>1 Commit 88|1>0 Already done',
        ),
      ),
      page(
        'Tidy up at the end',
        `When may you forget? The coordinator may delete its record once *everyone* has confirmed. Before that, somebody might still ask.

One participant that’s been gone for weeks can keep a record alive for weeks. It’s a tiny amount of data and a good reminder that a machine is missing.`,
        dial(
          'Participants still missing',
          [0, 3, 2],
          (n) =>
            `With {} of 3 confirmations missing, the coordinator ${n ? `keeps the record and **repeats** the decision to ${n === 1 ? 'one participant' : n + ' participants'}` : 'can **delete** the record'}.`,
        ),
      ),
    ],
    [
      page(
        'Restarts are ordinary',
        `A system that recovers well can be restarted at any time, and that changes how you work. Updates are no longer scary. A strange state can be cleared by switching it off and on.

Some teams go further and have no normal shutdown at all. They just pull the plug. Then the recovery is tested every single day.`,
        loop('Run|Stop at any moment|Read the log|Finish what’s open'),
      ),
    ],
    [
      'The decision is on disk. Two participants haven’t confirmed yet. Is there anything left to decide, or only something left to deliver?',
      'Look for the participants without a final confirmation. Even those who may have finished already count, because the coordinator can’t know.',
    ],
    [
      'After a restart, the coordinator repeats the saved decision and never makes a new one.',
      'Everyone who hasn’t confirmed gets the decision again, even if they’ve acted on it already.',
    ],
  ),
  lesson(
    [
      page(
        'Planning without a master plan',
        `You’re planning a trip: train, hotel, concert. No agency books all three at once. So you book them one by one. If the concert is sold out in the end, you cancel the hotel and then the train.

You didn’t need a big all-or-nothing deal. You needed a cancellation option for each step.`,
        steps('Book the train|Book the hotel|Concert: sold out|Cancel the hotel|Cancel the train'),
      ),
      page(
        'Small steps, each with an undo',
        `A [[saga]] is that approach in software. Every step is an ordinary transaction on one machine, and each comes with a [[compensation]], an action that makes up for it.

Nobody holds locks for minutes while a slow partner thinks about it. That’s the big gain.`,
        compare(
          'It all works=Three steps, one after the other. Done.',
          'Step 3 fails=Steps 1 and 2 are made up for, in reverse order.',
          lanes('Trip|Train|Hotel|Concert', '0>1 Book|0>2 Book|0>3 Book'),
          lanes('Trip|Train|Hotel|Concert', '0>1 Book|0>2 Book|0>3x Book|0>2 Cancel|0>1 Cancel'),
        ),
      ),
    ],
    [
      page(
        'Undoing isn’t erasing',
        `A canceled booking leaves traces. For a while, the hotel really was full, and somebody else was turned away. The refund appears on your statement as a second line.

So a saga isn’t [[atomic]] in the strict sense. Others can see the middle of it, and you have to be okay with that.`,
        python(
          `look_at = 2  # minute at which another guest checks, try 1
free = {1: 1, 2: 0, 3: 1}  # booked at 2, canceled at 3

print("minute", look_at, "-> rooms free:", free[look_at])
if free[look_at] == 0:
    # The saga did everything right, and this guest is still gone.
    print("the other guest leaves")`,
          'Look before the booking: set `look_at` to `1`.',
          'look_at = 2 ~> look_at = 1',
          'rooms free: 1',
        ),
      ),
      page(
        'Put the point of no return last',
        `Some steps can’t be undone: a package that’s been shipped, a concert that’s been played, an email. So put everything that might fail *before* them.

If you order the steps well, you rarely need a compensation at all.`,
        choose('email first|email last', [
          'With the {}, a failed payment means that you have to send **an apology**.',
          'With the {}, a failed payment is a quiet matter. **Nobody ever knew.**',
        ]),
      ),
    ],
    [
      page(
        'The undo can fail, too',
        `The cancellation gets a timeout. Now what? You repeat it, with the same ID, until it works. A saga has to write down how far it got, so that it can carry on after a crash.

In the end, there’s a list that a person looks at. Not every mess can be cleaned up by a program, and it’s better to say so.`,
        code(
          'done = ["train", "hotel"]\nfor step in reversed(done):\n    retry(cancel[step], id=trip.id)',
          [1, 2],
          'Backward, repeatedly, with the same ID',
        ),
      ),
    ],
    [
      '',
      'Undo the steps in the opposite order, last one first, because the later ones depend on the earlier ones.',
    ],
    [
      'Each finished step needs its own undo action, and some effects can only be apologized for.',
      'Undo steps run backward, so nothing is removed while something still depends on it.',
    ],
    'The seat becomes free again.|The money goes back as a new payment.|A sent email can’t be unsent.',
  ),
  lesson(
    [
      page(
        'Two people, one parking spot',
        `You see a free spot and tell your friend on the phone: *I found one!* Then you drive around the block, and it’s gone. Seeing it was not the same as having it.

Between *look* and *take*, the world can change. If those two are separate steps, you’ll lose now and then.`,
        lanes('Ana|Spot|Ben', '0>1 Is it free?|2>1 Is it free?|2>1 Parks|0>1 Parks?!'),
      ),
      page(
        'Look and take in one move',
        `The fix is to combine both into a single step that the storage carries out on its own: *take it if it’s free*. Then exactly one of the two gets a yes.

In a database, that’s a single line with a condition. The number of changed rows tells you whether you won.`,
        code(
          "UPDATE seats\nSET owner = 'ana'\nWHERE id = 'K9'\n  AND owner IS NULL",
          [3],
          'Changes one row, or none',
        ),
      ),
    ],
    [
      page(
        'Two different kinds of safe',
        `Atomic commit makes sure that *your* purchase happens completely or not at all. It doesn’t care that somebody else is doing the same thing next to you. Two complete purchases of one seat are both perfectly atomic.

The rule *one seat, one owner* is an [[invariant]]. Someone has to guard it separately.`,
        versus(
          'Atomic commit: My payment and my seat belong together',
          'A rule on the seat: Only one of us can have it',
        ),
      ),
      page(
        'The complete purchase',
        `Put the pieces in order, and it reads almost like a recipe. Every line is there because of one particular disaster.

Take out any one of them and think about who will be unhappy.`,
        story(
          'ID=The browser makes a request ID. Protects against repeats.|Claim=“Take K9 if it’s free.” Protects against rivals.|Record=Order, seat and ID are saved together. Protects against a crash.|Reply=If it gets lost, the browser asks again with the same ID.',
        ),
      ),
    ],
    [
      page(
        'How to get out of the way',
        `Some designs avoid the fight altogether. A shop can hold the seat for ten minutes while you type in your card number. Everyone else sees *taken*, and if you leave, it becomes free again.

That’s a small [[saga]], by the way: reserve, pay, confirm, and a timer as the compensation.`,
        dial(
          'Minutes a seat is held',
          '1|*10|60',
          (n) =>
            `Holding a seat for {} ${n === 1 ? 'minute' : 'minutes'}: ${n === 1 ? 'some buyers **lose it while typing**' : n === 10 ? 'enough time to pay, and **soon free** if you leave' : 'a sold-out show with **hundreds of empty seats** in abandoned carts'}.`,
        ),
      ),
    ],
    [
      'Both customers looked first and then bought. By the time they bought, what they had seen was no longer true. What would have to be checked, and when?',
      'There are three dangers here: the same request twice, two different buyers, and a decision that gets lost in a crash. Which measures cover them?',
    ],
    [
      'Checking and taking have to be one step, or two buyers can both see a free seat.',
      'All-or-nothing doesn’t stop two people from winning, so you also need a rule about the seat.',
    ],
  ),
]
