import { python, sql } from '../../run/model.ts'
import {
  balance,
  code,
  compare,
  flip,
  labels,
  lanes,
  lesson,
  note,
  page,
  sim,
  stack,
  strip,
  table,
  tiles,
  walk,
} from '../../read/model.ts'

export const transactions = [
  lesson(
    [
      page(
        'Swapping keys',
        `Two people swap apartments. If one of them hands over their key and the other suddenly runs off, someone’s out on the street. That’s why they do it at a notary’s: both keys on the table, and only then does each take the other one.

A [[transaction]] is the table at the notary’s. Either both keys change hands, or neither does.`,
        balance('Take $30', 'Give $30', 0),
      ),
      page(
        'Four letters',
        `With each one, think of a disaster it prevents.

The *C* is a little out of place. It’s more your job than the database’s. You name the rules, and it enforces them.`,
        labels(
          'row',
          'A=**Atomicity.** All or nothing. A crash in the middle leaves nothing half done.|C=**Consistency.** Your rules hold before and after.|I=**Isolation.** Others don’t see your half-finished work.|D=**Durability.** What’s been confirmed stays, even if the power goes out.',
        ),
      ),
    ],
    [
      page(
        'What does it look like in code?',
        `The frame is always the same: open, change, confirm. What happens if the program crashes in the middle?

Between *BEGIN* and *COMMIT*, nothing’s final. That’s the entire idea, and it carries the financial system.`,
        sql(
          `BEGIN;
UPDATE accounts SET money = money - 30 WHERE name = 'Ann';
UPDATE accounts SET money = money + 30 WHERE name = 'Ben';
ROLLBACK; -- never happened, try COMMIT
SELECT * FROM accounts;`,
          'Finish it properly: replace `ROLLBACK` with `COMMIT`.',
          'ROLLBACK; ~> COMMIT;',
          'Ann | 70',
          'accounts(name, money): Ann, 100; Ben, 50',
        ),
      ),
      page(
        'Keep it short',
        `A transaction holds locks. As long as it’s open, others may have to wait.

So never put a call to another service in there. If the payment provider takes ten seconds, your table is locked for ten seconds. Collect everything first, then open, change, and close. If you see an HTTP call between BEGIN and COMMIT in an interview, point it out. It’s a real problem in real companies.`,
        code(
          'BEGIN;\nUPDATE accounts SET money = money - 30\n  WHERE id = 1;\nUPDATE accounts SET money = money + 30\n  WHERE id = 2;\nCOMMIT;',
          [0, 5],
          'All or nothing',
        ),
      ),
    ],
    [],
    [
      'ACID is four promises in one word. In interviews, people want to know which one prevents which disaster. When does each thing go wrong: in the middle, afterward, or in parallel?',
      'A crash between the two steps. Which grouping makes sure that no money is lost?',
    ],
    [
      'In the middle, afterward, in parallel, against the rules: four disasters, four promises.',
      'Whatever belongs together has to be in the same transaction.',
    ],
    'It crashed in the middle.|It was already confirmed.|The other one wasn’t finished.|A rule was broken.',
  ),
  lesson(
    [
      page(
        'The rough draft',
        `A colleague’s writing a letter: *you’re fired*. You see it over their shoulder and tell everyone. Then they delete the sentence. It was only a draft.

What you’ve seen was real, and yet it never counted. In a database, that’s a [[dirty read]]: a value from a [[transaction]] that’s then taken back.`,
        lanes('Colleague|You', '0 Writes a draft|1 Reads it|0 Deletes it|1 Tells everyone'),
      ),
      page(
        "What's the harm?",
        `A pays in $100 and then takes it back. For a moment, there's a balance that was never confirmed. You decide who gets to do the next step. When does B have to look for things to go wrong?

B has now seen money that never existed, and may already have sent off the goods. The real problem: the wrong value *continues to spread* after it's long been undone. With the next level up, *read committed*, it can't happen.`,
        sim(
          'tx',
          { story: 'dirty', level: 0 },
          'Let B read the balance at the worst possible moment.',
          'wrong=1',
        ),
      ),
    ],
    [
      page(
        'How does the database do it?',
        `Does everyone have to wait until the other one is done?

In PostgreSQL, a dirty read isn’t possible at all, even if you ask for it.`,
        flip(
          'With locks=Whoever reads **waits** until the writer has finished.',
          'With versions=The old version’s still there. Whoever reads gets **the last confirmed one**, right away.',
          lanes('Writer|Reader', '0 Changes it|1 Waits|0 Commits|1 Reads the new one'),
          lanes('Writer|Reader', '0 Changes it|1 Reads the old one|0 Commits'),
        ),
      ),
      page(
        'The usual starting point',
        `*Which isolation level does your database use?* You should have an answer to that. In PostgreSQL, Oracle and SQL Server, it’s *read committed*. In MySQL, it’s *repeatable read*.

Read committed means: you only ever see what’s been confirmed. That sounds good, and usually it’s enough. But it has a gap, and that’s what the next lesson is about.`,
        table(
          'Database,Default/PostgreSQL,read committed/Oracle,read committed/SQL Server,read committed/MySQL,repeatable read',
        ),
      ),
    ],
    [],
    [
      'A dirty read sees something that never officially happened. Go through it from the end: what was undone, and who’d seen it before that?',
      '“Read committed” means: only what’s been confirmed may be seen. Where does someone see something that hasn’t been yet?',
    ],
    [
      'What’s been rolled back never happened, except for those who saw it.',
      'Writing is allowed. Showing it to others too early isn’t.',
    ],
    'That’s still allowed.|It reads something unfinished.|Now it’s as if it had never been.|That’s the real value.',
  ),
  lesson(
    [
      page(
        'Counting while people come and go',
        `You count the visitors in a museum, room by room. While you’re in room 3, a group walks from room 5 to room 1. You’ve missed them. Someone else goes from 2 to 4, and you count them twice.

Every number was right, and the total’s wrong. A long report in a database has the same problem. It needs a *photo* of the museum, and not a walk through it.`,
        lanes('Report|Database|Somebody', '0>1 Room 1?|1>0 12|2>1 Moves 5 people|0>1 Room 5?|1>0 3'),
      ),
      page(
        'The four levels',
        `Each [[isolation level]] rules out one more surprise. A adds up two accounts, and B moves $50 from one to the other in the middle of it. With *read committed*, the report can be $50 off, although every single number was right.

At the higher levels, A sees the data as it was at the start, no matter what the others do. Why not always take the strictest? It costs speed, and sometimes, transactions are stopped and have to be repeated.`,
        sim(
          'tx',
          { story: 'report', level: 1 },
          "Go up one level, and let B do its whole transfer between A's two reads. Is the sum right now?",
          'done=1 level>=2',
        ),
      ),
    ],
    [
      page(
        'A photo instead of a lock',
        `How can a report run for ten minutes without stopping everybody?

Many databases do it this way. It’s called *MVCC*, and that’s an abbreviation you should have heard of.`,
        python(
          `started = 5  # try 8
versions = [(1, 20), (7, 25)]  # (written at, price)

# Take the newest version that was there when you started.
print("sees:", [v for at, v in versions if at <= started][-1])`,
          'Start the report later: `started = 8`.',
          'started = 5 ~> started = 8',
          'sees: 25',
        ),
      ),
      page(
        'Which one do I choose?',
        `Think about what the transaction does. A single simple change? The default is enough. A report over many tables? You want a [[snapshot]], so *repeatable read*. Checking something and then acting on it? Then be careful, and think about *serializable* or a lock.

Say in a sentence *which surprise* you want to prevent. That’s worth more than being able to recite the table.`,
        table(
          'What it does,Level/one change,read committed/long report,repeatable read/check and act,serializable',
        ),
      ),
    ],
    [],
    [
      'Even if you only see finished changes, the world can change between two of your reads. What exactly is different the second time?',
      'The second question should get the same answer as the first. What does the transaction have to hold on to?',
    ],
    [
      'Each surprise has its own name, and each level rules out one more.',
      'A snapshot stays the same, no matter what happens outside.',
    ],
    'It never officially happened.|It’s the same row, with a new value.|It’s a row that wasn’t there before.',
  ),
  lesson(
    [
      page(
        '“Is anyone else coming?”',
        `You count the guests: 11. You put out 11 plates. When you come back from the kitchen, there are 12 people. Nobody’s changed. There’s just *one more*.

You could have held on to all 11 guests, and it wouldn’t have helped. That’s a [[phantom]]. You can’t lock a row that doesn’t exist yet.`,
        strip('guest|guest|guest|new!', [3]),
      ),
      page(
        'Same row or new row?',
        `In the last lesson, a known row had a new value. This time, no row changes at all. A counts the bookings, and a moment later, it counts them again.

That's a [[phantom]]: a new row that also matches the question. If you're asked about the difference, say: *one's about a row, and the other's about a set.* It isn't enough to protect the rows you've seen. You'd have to protect the gap as well.`,
        sim(
          'tx',
          { story: 'phantom', level: 1 },
          'Choose the steps so that A gets two different answers to the same question.',
          'wrong=1',
        ),
      ),
    ],
    [
      page(
        'Where does it hurt?',
        `A meeting room may only be booked once per hour. You check: is anything there between 2 and 3? No. So you enter your booking.

The solution’s usually a rule in the database itself, for example that periods in the same room may not overlap.`,
        sql(
          `CREATE TABLE room (slot TEXT);
-- Both looked first and saw that it was free.
INSERT OR IGNORE INTO room VALUES ('Fri 10:00');
INSERT OR IGNORE INTO room VALUES ('Fri 10:00');
SELECT 'booked' AS what, COUNT(*) AS times FROM room;`,
          'Let the database guard it: add `UNIQUE`.',
          'slot TEXT ~> slot TEXT UNIQUE',
          'booked | 1',
        ),
      ),
      page(
        'It depends on the database',
        `In the SQL standard, *repeatable read* may still show phantoms. In PostgreSQL, you won’t see any, since you’re working with a [[snapshot]]. MySQL locks the gaps between the rows.

So the right answer often begins with *it depends on the database*. That’s not dodging the question. It’s simply true. You only have to go on to say what it depends on.`,
        stack('Serializable|Repeatable read|Read committed', 1),
      ),
    ],
    [],
    [
      'No row was changed. Still, the second answer is different from the first. So what’s different?',
      'The old rows are all still there, and one has been added. Which of them match the filter?',
    ],
    [
      'A phantom isn’t a changed row. It’s a new one.',
      'The same question can suddenly have more answers.',
    ],
  ),
  lesson(
    [
      page(
        'Two people, one document',
        `You and a colleague download the same file. Both of you change something, and both upload it again. Whoever’s second wins, and the other one’s work is gone. Nobody gets a message.

It’s called a *lost update*, and it happens in every form with a *Save* button. The cure is one additional number.`,
        lanes(
          'You|File|Colleague',
          '1>0 Version 3|1>2 Version 3|2>1 Saves|0>1 Saves, too|1 First one is gone',
        ),
      ),
      page(
        'The number does the work',
        `Every row gets a column called *version*. When saving, you say which one you've seen. If there's a different one now, someone was faster, and nothing is saved. The level chosen here checks for exactly that.

There's no lock and no waiting. That's why it's called [[optimistic|optimistic locking]]: you assume it'll be fine, and check at the end. The second one has to start over, and that's the point. Without the check, a sale would be gone, and nobody would know.`,
        sim(
          'tx',
          { story: 'lost', level: 2 },
          'Let both read the stock before anyone saves. One of them should be stopped.',
          'aborted=1 level=2',
        ),
      ),
    ],
    [
      page(
        'Optimistic or pessimistic?',
        `The opposite is to lock right away, with *SELECT … FOR UPDATE*. When do you take which one?

The question to ask yourself is always: *how often do two people really want the same thing?*`,
        compare(
          'Optimistic=Conflicts are **rare**. A form that one person edits. If it does happen, they have to do it again.',
          'Pessimistic=Conflicts are **common**. The last concert tickets. It’s better to wait in line than to try ten times.',
        ),
      ),
      page(
        'And what do I show the user?',
        `*Error 409* doesn’t help anyone. The person just spent ten minutes typing.

So never throw away their text. Show what the other one has changed, and let them decide. A wiki does it like that. This is no longer a database question, but it’s a good sign if you think of it. Behind each conflict, there’s someone who’s about to lose their patience.`,
        code(
          "UPDATE pages\nSET text = '…', version = 4\nWHERE id = 12\n  AND version = 3;   -- 0 rows? conflict!",
          [3],
          'SQL',
        ),
      ),
    ],
    [],
    [
      'Optimistic locking doesn’t lock at all. It checks at the end whether anyone else has been there. Which version does each of the two expect?',
      'The row has moved on in the meantime. Which version do you have to have seen to be allowed to change it?',
    ],
    [
      'Whoever read an old version doesn’t get to overwrite the new one.',
      'First look at the current state, then save.',
    ],
  ),
  lesson(
    [
      page(
        '“Someone will stay with the kids”',
        `Two parents want to go out for a moment. Each looks: *the other one’s there, so it’s fine.* Both leave, through different doors. The kids are alone.

Each of them checked, and each of them was right. The rule was broken anyway. This is [[write skew]], and it’s a favorite of interviewers because many good solutions don’t catch it.`,
        lanes(
          'Parent 1|House|Parent 2',
          '1>0 Two are here|1>2 Two are here|0 Leaves|2 Leaves|1 Nobody’s here',
        ),
      ),
      page(
        "Why doesn't the database notice?",
        `Two doctors are on call, and one has to stay. Both check first, and both follow the rule. The level is the same one that saved us in the last lesson. It notices when two people change *the same* row.

But here, they've changed two different ones. That's the difference from a lost update. There, they fight over a row. Here, they fight over a *rule*, and the database knows nothing about it.`,
        sim(
          'tx',
          { story: 'doctors', level: 2 },
          'Send both doctors home, although each of them has checked.',
          'wrong=1',
        ),
      ),
    ],
    [
      page(
        'Three ways out',
        `All of them make sure that the two can’t miss each other, each in its own way.

The second one’s often the simplest: give them something to fight over.`,
        tiles(
          'Serializable=The database notices it **by itself** and aborts one of them. You have to repeat it.|Lock a shared row=Both have to go through **the same row**, such as the one for the shift.|Lock what you’ve read=**SELECT … FOR UPDATE** on all doctors on call. The second one waits.',
        ),
      ),
      page(
        'How to recognize it',
        `There’s a pattern: *check something over several rows, and then change just one of them.*

At least one admin has to remain. The total of all accounts mustn’t fall below zero. No more than 20 people per course. If you hear something like that, ask yourself: what if two do it at once? You’ll find this problem in nearly every system that has rules, and in many, it’s never been fixed.`,
        note(
          'Rules over several rows',
          'Admins: at least 1|Course: at most 20|Accounts together: not below 0',
        ),
      ),
    ],
    [],
    [
      'Two transactions can each follow the rules, and break them together. For that, both have to look before either of them does something.',
      'The second one should see what the first has done. When does it have to look?',
    ],
    [
      'Each one was right on its own. Together, they weren’t.',
      'If the second one looks after the first has acted, the rule holds.',
    ],
    'The rule’s still fine for Ann.|For Ben as well, and that’s the problem.|One left. Still allowed.|Now nobody’s left.',
  ),
  lesson(
    [
      page(
        'The bartender’s notepad',
        `It’s Friday night, and the bar’s full. The bartender doesn’t enter each beer in the books. They make a mark on a notepad. The books are done after closing. If the power goes out, the notepad’s still there.

A database does the same. The change goes in the [[write-ahead log]] first. The table itself follows later.`,
        note('Notepad', 'Table 4: 3|Table 7: 2|Table 9: 1'),
      ),
      page(
        'Why is the list faster?',
        `Both have to be saved to disk. Then where’s the difference?

On old hard drives, it was a factor of a hundred. Even with an SSD, it’s well worth it.`,
        compare(
          'Straight into the table=Ten changes in ten different places. **Ten jumps.**',
          'Into the log=Ten changes one after another, at the end of a file. **One go.**',
          strip('x|·|x|·|·|x|·|x', [0, 2, 5, 7]),
          strip('1|2|3|4|5|6|7|8', []),
        ),
      ),
    ],
    [
      page(
        'After a crash',
        `The server restarts. In the table, there are old values, because it hadn’t gotten around to it yet.

It takes a few seconds, and then everything’s as it should be. That’s what the *D* in ACID is made of.`,
        walk(
          'Read=The database opens the log at the last point where everything was saved.|Repeat=Everything after that’s done again, in the same order.|Undo=Whatever has no COMMIT doesn’t count.|Open=Now customers may come back in.',
        ),
      ),
      page(
        'The dangerous switch',
        `*Turn off fsync, and it’s ten times faster!* You’ll find tips like this on the internet. It’s even true.

But then “saved” only means: *it’s in the operating system’s memory*. If the power goes out, the last few seconds are gone, although the customers have already received a confirmation. For test data, that’s fine. For orders, it isn’t. Whoever asks you about it wants to know if you’ve understood what’s being traded here.`,
        stack('In the program’s memory|In the system’s memory|On the disk: safe', 2),
      ),
    ],
    [],
    [
      'Writing the change down in a list is quick. Putting it in the right place in the table takes longer. Which of the two is enough for a promise?',
      'The customer only hears “done” when nothing can be lost any more. What has to be on the disk by then?',
    ],
    [
      'It’s enough if it’s written down somewhere safe. It can be tidied up later.',
      'First the log on disk, then the answer. The table can wait.',
    ],
  ),
  lesson(
    [
      page(
        '“Did you get my order?”',
        `You order a pizza by phone, and the line goes dead. Did they get it? If you call again and just order, you might get two. If you don’t call, maybe none.

So you say: *I’m the one with order number 4471. Is it there?* With this number, you can call as often as you like. In software, it’s the [[idempotency key]].`,
        lanes(
          'You|Pizzeria',
          '0>1 4471: one pizza|1>0x Got it!|0>1 4471: one pizza|1>0 Already in the oven',
        ),
      ),
      page(
        'Where does the number come from?',
        `A small decision with big consequences.

It has to be made *before the first attempt* and be stored somewhere, so that even a restarted app uses the same one again.`,
        python(
          `made_by = "server"  # try "app"
tries = ["n1", "n2"] if made_by == "server" else ["n1", "n1"]

# A new number for each try makes them look like two orders.
print("second try:", "seen before" if tries[0] == tries[1]
      else "looks like a new order")`,
          'Let the app make it up before sending: `"app"`.',
          'made_by = "server" ~> made_by = "app"',
          'seen before',
        ),
      ),
    ],
    [
      page(
        'Why in the same transaction?',
        `You store the order and then, separately, the key. What if it crashes in between?

Both together or neither. It’s what you learned about [[atomicity]], only in a new outfit.`,
        compare(
          'Separately=The order is stored, and the key isn’t. The next attempt **orders again**.',
          'Together=Either both are there or neither. **Either way, the next attempt does the right thing.**',
          table('Order,Key/saved,missing'),
          table('Order,Key/saved,saved'),
        ),
      ),
      page(
        'What if two arrive at once?',
        `An impatient person clicks twice. Both requests arrive at the same millisecond, on two different servers. Both look: *key not there yet*.

Now a *unique constraint* helps. The database allows each key only once. One of them can insert it, and the other gets an error, waits a moment and returns the first one’s result. So it’s not your code that decides who wins. It’s the database, and it never overlooks anything.`,
        lanes('Server A|Database|Server B', '0>1 Key 4471|2>1 Key 4471|1>0 Yours|1>2x Already taken'),
      ),
    ],
    [
      page(
        'Transactions in one minute',
        `Four disasters and what helps against them.

Databases are correct, but not always fast. That’s why people put something in front of them: a cache.`,
        tiles(
          'Crash in the middle=**Atomicity.** All or nothing.|Two edit the same thing=A **version number**.|Two break a rule together=**Serializable**, or a shared lock.|The answer got lost=An **idempotency key**.',
        ),
      ),
    ],
    [
      'The order is in the database. Only the answer got lost. The same request comes again. What should happen?',
      'Who’s allowed to order is decided at the very beginning. What has to be together in one transaction, and when does the customer get their answer?',
    ],
    [
      'The second time, you give the answer, and don’t do the work.',
      'First claim the key, then work, then confirm it all together.',
    ],
  ),
]
