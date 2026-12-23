import { python } from '../../run/model.ts'
import { bars } from '../../llm/model.ts'
import {
  code,
  compare,
  dial,
  flip,
  lanes,
  lesson,
  lines,
  links,
  machine,
  note,
  page,
  runs,
  stack,
  steps,
  strip,
  table,
  tiles,
  versus,
  walk,
} from '../../read/model.ts'

export const rounds = [
  lesson(
    [
      page(
        'How these rounds work',
        `For the rest of the course, there’s one problem per lesson, and nobody tells you which topic it’s about. That’s how it is in a real interview, too.

Four steps nearly always help: *repeat what you’ve understood*. *Ask a question.* *Think out loud.* *Then say what you’d do and what it costs.* If you get stuck, go back to step two. Asking isn’t a weakness. It’s what they’re hoping for.`,
        steps('Say it in your own words|Ask|Think out loud|Decide, and name the price'),
      ),
      page(
        'The café with two waiters',
        `You tell one waiter: *no milk, please*. The other one brings the coffee, with milk. The first one remembered it *in their head*. If they’d written it on the order, everyone would have known.

So in this round, first ask: *how many servers are there?* With just one, there’d be no problem at all.`,
        flip(
          'In their head=Works, as long as **the same one** always comes.',
          'On the order=Works with **any** of them, and even if one goes home.',
          links('You|You again', 'Waiter 1|Waiter 2', '0>0|1>1'),
          links('Waiter 1|Waiter 2', 'The order', '0>0|1>0'),
        ),
      ),
    ],
    [
      page(
        '“Then always send people to the same server!”',
        `That does exist. It’s called *sticky sessions*. What do you say to it?

It isn’t wrong, but it’s a crutch. Say that it’s a quick fix, and then name the real solution.`,
        python(
          `down = None  # try 1
carts_on = {0: ["Ann"], 1: ["Bo"], 2: ["Cy"]}

# It works fine, until one of them needs a restart.
print("carts lost:", carts_on.get(down, []))`,
          'Let server 1 fail: `down = 1`.',
          'down = None ~> down = 1',
          "lost: ['Bo']",
        ),
      ),
      page(
        'How to say it',
        `*The cart’s in the memory of one server. With several of them, the next request ends up somewhere else, and there’s nothing there. I’d put it in a shared store, for example in the database under the customer’s number. That costs one more query for each page. If that’s too slow, I’d put a cache in front.*

Notice the order: cause, solution, price, next step. You can use this frame in every round. It gives you something to hold on to when you’re nervous.`,
        stack('The cause|The solution|The price|The next step'),
      ),
    ],
    [],
    [
      'If something disappears now and then, ask where it’s kept, and who else can see that place. What happens if the next request ends up on another server?',
      'Server A is going to disappear completely. Where does the cart have to be so that nobody notices?',
    ],
    [
      'What only one server knows is gone for all the others.',
      'If it matters, it has to live outside the server.',
    ],
    'Everyone asks there.|Everyone can get at it.|The next server has a memory of its own.|The next server has a disk of its own.',
  ),
  lesson(
    [
      page(
        'Sort out the clues',
        `*The checkout’s frozen. The processor’s idle. There are no errors.* Before you say anything, sort the clues. An idle processor means that nobody’s computing. No errors means that nothing has crashed.

So everyone’s *waiting*. The only question is what for. You can work out this much without having seen a single line of code. Say it out loud. This is the moment when your interviewer starts nodding.`,
        note('Clues', 'Processor: idle|Errors: none|So: everyone’s waiting'),
      ),
      page(
        'Forks and philosophers',
        `Three people sit at a round table. Between them, there are three forks. To eat, each one needs two. Each takes the fork on their left.

It’s a famous puzzle from 1965. You already know the way out: *one fewer at the table*, or *everyone takes them in the same order*.`,
        walk(
          'First=Everyone takes one. Three forks, three hands.|Second=Everyone reaches for another. **There are none left.**|Wait=Everyone waits for someone else to put theirs down.|Forever=Nobody’s going to. No one can eat with one fork.',
        ),
      ),
    ],
    [
      page(
        'What would you change?',
        `All of these work. Which one would you start with?

Best of all is the third one. If you never need a second one, you can’t wait for one.`,
        tiles(
          'A larger pool=It’ll hold up for a while. **It only takes more people.**|A timeout=After 5 seconds, someone gives up and **gives theirs back**. A good safety net.|Never need two=Do everything with **the same connection**. It fixes the cause.|Let fewer in=A limit at the entrance, so **one’s always free**.',
        ),
      ),
      page(
        'Prove it',
        `*How would you know that it’s really that?* This follow-up always comes. So have something ready.

Get a list of all threads. If everyone’s at the line *get a connection from the pool*, it’s clear. Look at the pool: is it at 5 of 5, and has been for minutes? And in the database: five connections open, all of them *idle in transaction*. Three places, one picture. After that, nobody doubts it.`,
        code(
          'pool: 5 of 5 in use, 212 waiting\n\nthread-1  waiting in pool.get()\nthread-2  waiting in pool.get()\nthread-3  waiting in pool.get()',
          [0],
          'What you’d find',
        ),
      ),
    ],
    [],
    [
      'A pool can lock up although nothing is broken. All it takes is for everyone to hold one and need another. How many are left once all five have started?',
      'Everyone keeps one and needs a second. How many may start so that one’s left over for somebody?',
    ],
    [
      'Everyone holds one and waits for a second. So nobody ever lets go.',
      'One free place is enough for the first to finish and make room.',
    ],
  ),
  lesson(
    [
      page(
        'The game of telephone',
        `Ten children sit in a row. The first one whispers *apple tree*, and at the end, *happy bee* comes out. Who changed it?

You could ask the last one. But they only passed on what they heard. So you go along the row, and with each child, you ask two things: *what did you hear, and what did you say?* Where the two are different, you’ve got it.`,
        lanes('Source|Copy|Screen', '0>1 apple tree|1>2 happy bee|2 Shows: happy bee'),
      ),
      page(
        'Begin in the middle',
        `There are five places between the source and the screen. Which one do you look at first?

That’s bisecting again. It works in space just as it does in time.`,
        python(
          `stations = 8  # try 1000

left, looks = stations, 0
while left > 1:
    left = -(-left // 2)  # half of them are out
    looks += 1
print("looks:", looks)`,
          'Take a longer path: `1000` stations.',
          'stations = 8 ~> stations = 1000',
          'looks: 10',
        ),
      ),
    ],
    [
      page(
        'Why did it stay there?',
        `You’ve found the cache. Now comes the more important question: *why wasn’t it cleared?*

Whoever only clears the cache will be back tomorrow. Look for the reason, not only for the place.`,
        tiles(
          'No expiry=Someone forgot the TTL. **It’ll be there forever.**|Wrong order=It was cleared **before** the change. The old one came back.|Someone changed it directly=A script changed the database, and **nobody told the cache**.|The message was lost=“Please clear this” **never arrived**.',
        ),
      ),
      page(
        'Repair it and prevent it',
        `Separate the two in your answer. *Right now*: clear this one entry, or go around it, so that the dashboard’s correct again. *From now on*: an expiry time as a safety net, and clearing after the change.

And one more: show *when* the number’s from. “As of 10:42” costs one line, and nobody has to guess any more. If a value can be a little old, tell people. It’s the most honest solution, and it’s often enough.`,
        note('Dashboard', 'Sales today: 90|As of: 10:42'),
      ),
    ],
    [],
    [
      'When data is outdated, walk from the source to the screen and find the first place where it’s wrong. What does each place *receive*, and what does it *pass on*?',
      'The cache has the old one and won’t let go. How do you get to the right value without touching anything?',
    ],
    [
      'The culprit’s where the right thing goes in and the wrong thing comes out.',
      'If a copy’s in the way, go around it.',
    ],
    'That’s the source, and it’s right.|It’s just as new.|Here, it’s suddenly the old one.|It only shows what it was given.',
  ),
  lesson(
    [
      page(
        'The letter that never got sent',
        `You sign a contract, put it in the drawer, and want to send the other side a letter. On the way to the mailbox, you’re called away. The contract’s valid, and nobody knows about it.

The mistake: *two* actions that belong together, with a gap between them. If you’d put the letter in the drawer *together with* the contract, someone could still send it later.`,
        lanes('Program|Database|Others', '0>1 Order saved|0 Crash|0>2x Message'),
      ),
      page(
        'Could you turn it around?',
        `First send, then save. Then the message can’t be missing!

Whichever way around you do it, there’s a gap. Changing the order doesn’t close it. It only moves it.`,
        compare(
          'Save, then send=Crash in between: there’s an order, and **nobody knows about it**.',
          'Send, then save=Crash in between: everyone’s been told about an order **that doesn’t exist**.',
          strip('saved|crash|–', [1]),
          strip('sent|crash|–', [1]),
        ),
      ),
    ],
    [
      page(
        'The outbox',
        `The trick is to make *one* step out of the two.

The [[outbox]] is a very ordinary table. What sends the messages is called a [[relay]].`,
        walk(
          'Save=The order *and* a row that says “to be sent”. **In one transaction.**|Crash=Doesn’t matter. The row’s there.|Send=A small program looks for rows like that and sends them.|Check off=When it’s arrived, the row’s marked as done.',
        ),
      ),
      page(
        'And if the relay crashes?',
        `Between *sent* and *checked off*, there’s a gap again. If it crashes there, it’ll send the message a second time.

That’s fine, because *twice* can be handled: the receiver writes down the number. You know that already. So this chain is complete: the outbox makes sure that nothing’s lost, and the receiver makes sure that nothing’s done twice. Say both sentences together. That’s full marks.`,
        versus('Outbox: Nothing gets lost; May come twice', 'Receiver: Remembers the ID; Does it once'),
      ),
    ],
    [],
    [
      'The order’s been saved, and then the program dies. Nobody learns about it. Where should the message have been so that it survives the crash?',
      'What has to be saved together? And who sends it later, if the first program’s long gone?',
    ],
    [
      'If it’s saved together with the order, it can’t get lost any more.',
      'First save both, then send, then check it off.',
    ],
  ),
  lesson(
    [
      page(
        'Emptying a lake with a cup',
        `You scoop with a small cup, very carefully, always just one cup at a time. And you pour all of it into the same bucket. The cup’s small, but the bucket’s full soon.

That’s what happens in this round. *But we’re reading in batches!* say the developers. They are. And then they put every batch in a list.`,
        lines('Keep:5 10 15 20 25 30|Let go:5 5 5 5 5 5', 'Batches', 'MB'),
      ),
      page(
        'Find the bucket',
        `Both versions read a hundred rows at a time. What’s the difference?

If you’re shown code like this, look for a list that’s only ever added to. That’s nearly always it.`,
        flip(
          'With a bucket=*rows* **gets longer and longer**. It’s all written at the end.',
          'Without one=Each batch is written **right away**, and forgotten.',
          code('rows = []\nfor batch in read(100):\n    rows += batch      # grows!\nwrite(rows)', [2]),
          code('for batch in read(100):\n    write(batch)       # gone', [1]),
        ),
      ),
    ],
    [
      page(
        'What if the receiver’s slow?',
        `You write batch after batch over the network. The customer has a slow connection. Where does the data go in the meantime?

You’ve heard of this one: *backpressure*. Every pipe needs a way to say *stop*.`,
        python(
          `wait = False  # try True
read, sent = 50, 10  # MB per second

# If you don't wait, everything unsent stays with you.
print("piled up:", 0 if wait else (read - sent) * 10, "MB")`,
          'Wait for the receiver: set `wait` to `True`.',
          'wait = False ~> wait = True',
          'piled up: 0 MB',
        ),
      ),
      page(
        'Better still: don’t do it on the side',
        `An export of ten million rows takes minutes. Should a web server do that while people are waiting?

Suggest something else: *the request only creates a job. A worker writes the file piece by piece, puts it in a store, and sends a link when it’s done.* Then nobody’s waiting, nothing times out, and if it crashes, the worker starts again. That turns a memory problem into a design. This is the step from *good* to *very good*.`,
        lanes(
          'You|Server|Worker',
          '0>1 Export, please|1>0 OK, I’ll write to you|1>2 Job|2>0 Here’s the link',
        ),
      ),
    ],
    [],
    [
      'Reading in small batches saves memory only if you also let go of them. After each batch, ask: what’s been added, and what’s been freed?',
      'Each batch takes 5 MB. How many have to be kept until it’s 40 MB altogether?',
    ],
    [
      'Whoever keeps everything fills up, no matter how small the pieces are.',
      'One grows with the number of pages, and the other stays where it is.',
    ],
  ),
  lesson(
    [
      page(
        'The wedding at the bakery',
        `You want one roll. In front of you, there’s someone ordering 400 for a wedding. *Whoever came first gets served first* sounds fair. It doesn’t feel like it.

Any system that many customers share has this problem. One [[tenant]] imports a million rows, and everybody else thinks that the site’s down.`,
        runs('One line:A A A A A A B'),
      ),
      page(
        'Everyone gets their own line',
        `And then you take one job from each line, in turn. How many are ahead of B now?

The big customer hardly loses anything. For the small one, it changes everything.`,
        dial(
          'Jobs from A',
          '5|50|*400',
          (n) =>
            'If A has sent {} jobs first, B waits for **all ' +
            n +
            '** in one shared line, but for only **one** if they take turns.',
          (n) => bars('One line|Taking turns', [n, 1], 'Jobs ahead of B', '', 400),
        ),
      ),
    ],
    [
      page(
        '“We’ll just add more servers”',
        `It’s the first idea most people have. What’s wrong with it?

A gap that’s there gets filled. So you need a rule, not just more room.`,
        python(
          `servers = 2  # try 20
big_customer = 1000  # jobs, all at once

# More servers make the line faster, but it's still in front.
print("others wait:", big_customer // servers, "rounds")`,
          'Take ten times as many: `servers = 20`.',
          'servers = 2 ~> servers = 20',
          '/others wait: 50 r/',
        ),
      ),
      page(
        'How much is each one allowed?',
        `Three rules that go well together: *a limit for each customer*, *turns between the lines*, and *not too many at once*. And for the very big ones, a lane of their own.

Then ask back: *are all customers equal?* Someone who pays more may well get a larger share. It’s not a technical question, and that’s why it’s such a good one. It shows that you’re thinking about the business as well.`,
        table('Plan,Requests per minute,At once/free,sixty,two/paid,a thousand,ten'),
      ),
    ],
    [],
    [
      'One sends so much that everyone else gets stuck behind them. What would have to be different so that the others also get their turn?',
      'There are two places. A was first. How do you make sure that B gets one of them?',
    ],
    [
      'One shared line isn’t fair if somebody brings a thousand jobs.',
      'If everyone takes turns, the small ones are done quickly.',
    ],
  ),
  lesson(
    [
      page(
        'Moving without closing',
        `A store moves to the building next door. Do you close for a week? You could also set up the new one first, have both open for a while, and put up a sign. Only when no one’s coming to the old one do you turn off the lights there.

Changing a database while people are using it is a [[migration]]. It works just the same: *add, move over, remove*.`,
        runs('Old store:open open open sign -|New store:- build open open open'),
      ),
      page(
        'Why not in one go?',
        `Renaming a column takes a millisecond. So why all this effort?

There’s always a moment when both are running. You can’t avoid it. You can only be ready for it.`,
        python(
          `seconds = 0  # until the last server is new, try 300
requests = 50  # per second, for the old servers

# In reality, it's never zero.
print("errors:", seconds * requests)`,
          'Update the servers one by one: `seconds = 300`.',
          'seconds = 0 ~> seconds = 300',
          'errors: 15000',
        ),
      ),
    ],
    [
      page(
        'Filling in a million rows',
        `The old rows need a value in the new column, too. That’s the [[backfill]]. All at once?

And do it *after* you’ve started writing to both. Otherwise, new gaps appear while you’re filling the old ones.`,
        compare(
          'All at once=One command, one huge transaction. **The table’s locked for minutes.**',
          'In small steps=A thousand rows, a short break, the next thousand. **Nobody notices.**',
          bars('Longest wait', [240], 'Seconds', '', 240),
          bars('Longest wait', [0.1], 'Seconds', '', 240),
        ),
      ),
      page(
        'What if it goes wrong?',
        `*And how do you get back?* This question’s coming, and it’s your chance to shine.

After each of the small steps, you can stop or go one back, since both are still there. Only the last one, deleting, is final. So wait with it. A week, or a month. A column that nobody reads costs nearly nothing. A column that you’ve deleted too early costs you a weekend.`,
        strip('add|write both|fill in|read new|drop', [4], 'undo|undo|undo|undo|final'),
      ),
    ],
    [],
    [
      'While you update a system, old and new versions run side by side. Every step has to work for both. When can the old column go, and what has to be true first?',
      'Nobody may read a field that’s missing or empty. So what has to be complete before the readers move?',
    ],
    [
      'Add first, then move over, and only take away at the very end.',
      'First everything has to be filled in and checked. Only then may anyone read it.',
    ],
    'Nobody’s using it yet, so it does no harm.|From now on, no new gaps.|Now the old ones are there, too.|Now it’s complete.|Nobody needs it any more.',
  ),
  lesson(
    [
      page(
        'The last round',
        `A concert has 5,000 seats, and 200,000 people want one. At 10 a.m., the sale begins. *How would you build that?*

Take a breath. You don’t need a brilliant idea. You’ve got everything already: keys that make repeating harmless, a database that decides, an outbox that forgets nothing, and a line at the entrance. In this round, you’re only putting them together.`,
        machine('200,000 people', 'YOUR Design', '5,000 tickets'),
      ),
      page(
        'Ask first',
        `What do you want to know before you draw anything? Each of these questions can change the whole design.

Two minutes of questions save you twenty minutes in the wrong direction. And they show that you’d do the same at work.`,
        tiles(
          'How many at once?=200,000 in the first minute. So you need a **waiting room**.|Specific seats or just “a ticket”?=With specific seats, two people fight over **the same row**.|How long is a seat held?=Ten minutes to pay. So you need **an expiry**.|What if payment fails?=The seat has to be **free again**.',
        ),
      ),
    ],
    [
      page(
        'From the door to the ticket',
        `Follow one person on their way through. At each station, there’s something you already know.

If you can explain why each piece is there, you’ve understood the course.`,
        walk(
          'Wait=Only as many get in as the system can take. (Capacity)|Choose=The list of seats comes from the cache. It may be a little old. (Caches)|Reserve=“Take it, **if** it’s free.” One command. (Transactions)|Pay=With an idempotency key, so it’s never twice. (Guarantees)|Email=Through the outbox, so it’s never lost. (Messages)',
        ),
      ),
      page(
        'Where could it break?',
        `Don’t wait until you’re asked. Point to your own drawing and say: *what if this fails?* The database? Then nobody can buy, but nobody’s charged, either. The payment provider? We keep the seat for ten minutes and try again. The email service? The messages wait in the outbox.

And if you don’t know something? Say so, and say how you’d find out. No one knows everything. An honest *I’d have to measure that* is a good answer.`,
        note(
          'What if it fails?',
          'Database: no sales, no charges|Payment: hold the seat, retry|Email: waits in the outbox',
        ),
      ),
    ],
    [
      page(
        'You’ve made it',
        `112 lessons, from the first process to the last ticket. What will stay with you isn’t a list of answers. It’s a handful of questions that you can ask anywhere.

Take them with you. And if you’re nervous before an interview: these questions work even if your mind goes blank. Good luck!`,
        tiles(
          'Who else knows about it?=Threads, objects, caches, servers. **It’s always the same question.**|What if it crashes right here?=Put your finger **between any two steps**.|What if it happens twice?=Then it had better **do no harm**.|How would I notice?=**Measure** before you repair.',
        ),
      ),
    ],
    [
      'In a design interview, start with what must never happen. The rest of the design follows from it. For each one, ask: what’s the damage if it’s broken once?',
      'From the first request to the last email. What has to be in one transaction, and what may only come after it?',
    ],
    [
      'Whatever must never go wrong shapes the design. The rest is polish.',
      'Claim, reserve, commit, tell, remember: every step has its place for a reason.',
    ],
    'Two people at the same seat is a disaster.|That costs trust and money.|A second is annoying, nothing more.|Later is all right as well.',
  ),
]
