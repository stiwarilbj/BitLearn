import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  sim,
  versus,
  branch,
  cheat,
  thread,
  wire,
  lanes,
  links,
  strip,
  columns,
  waffle,
  loop,
  tiles,
  compare,
  story,
  lengths,
  labels,
  steps,
} from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  921: lesson(
    [
      page(
        'Not every “no” means the same',
        `You call a restaurant. If the line is busy, you try again in five minutes. If the voice says “This number isn't in service”, you can call a hundred times without getting anywhere.

Errors from a tool are the same. Some pass by themselves, and some never will. An agent that treats both alike either gives up too early or hammers on a closed door until the money is gone.`,
        versus(
          'Try again: Line busy (429); Server is restarting (503); No answer in time',
          'Don’t try again: Wrong address (404); Not allowed (403); Invalid date (400)',
        ),
      ),
      page(
        'Sort first, then act',
        `A few lines are enough to put the errors into the right drawer. The tool should do that itself, so the model doesn't have to guess what *503* means. All it needs to know is what makes sense now.`,
        js(
          `const passing = [429, 503, 504] // these go away by themselves

function advice(status) {
  if (status < 400) return 'fine, go on'
  if (passing.includes(status)) return 'wait, then try again'
  if (status === 401 || status === 403) return 'stop, ask for access'
  return 'change the request'
}
for (const status of [200, 503, 400]) {
  console.log(status, advice(status))
}`,
          'What about 403? Put it into the list in place of 400.',
          '[200, 503, 400] ~> [200, 503, 403]',
          '403 stop, ask for access',
        ),
      ),
    ],
    [
      page(
        'Errors of the model are different',
        `There's a third kind that ordinary programs don't have. The tool works, but the model has called it badly: a wrong room number, a date in the past, a field that doesn't exist.

Here, waiting doesn't help at all. A good explanation does. If the error says what was wrong and what's allowed, the model usually gets it right on the next try.`,
        thread(
          'call: book_room({"room": "D"})|result: {"isError": true, "text": "There is no room D. Rooms: A, B, C."}|call: book_room({"room": "C"})|result: {"booked": "C"}',
        ),
      ),
      page(
        'Which drawer is it?',
        `Go through a few everyday cases. For each, there's exactly one thing that helps, and doing something else only costs time.`,
        choose('503, try later|Unknown field “romm”|No access|Card declined', [
          '“{}”: **wait and repeat**, with the same request.',
          '“{}”: a typo of the model. **Tell it which fields exist.**',
          '“{}”: **stop**. Whoever may grant it has to decide.',
          '“{}”: repeating is useless and annoying. **Ask the person** for another card.',
        ]),
      ),
    ],
    [
      page(
        'How often is enough?',
        `Even with a passing error, there has to be an end. Three tries are a common choice. After that, it's probably not a hiccup anymore but a real outage, and the agent needs another plan or a person.

Count per run as well, and not only per call. Five tools with three tries each add up to fifteen calls, and the person is still waiting.`,
        branch(
          'Did it work?{yes~Go on;not yet~Fewer than 3 tries?{yes~Wait, then repeat;no~Another way or a person};never~Change something or stop}',
        ),
      ),
    ],
  ),
  922: lesson(
    [
      page(
        'Did the letter arrive?',
        `You've sent a letter and haven't heard anything. Maybe it got lost on the way. Maybe it arrived, and the *reply* got lost. From where you're sitting, both look the same.

It's no different with a payment. The agent sends it, and after thirty seconds there's still no answer. That's called a *timeout*. It doesn't mean “it failed”. It means “I don't know”.`,
        lanes(
          'Agent|Payment service',
          '0>1 Pay $20|1 Pays, and the money is gone|1>0x Reply gets lost|0 What now?',
        ),
      ),
      page(
        'One key makes it safe',
        `The solution is a number that you make up *before* the first try and send along every time. If the service sees the same number again, it knows: I've already done that. It doesn't pay again and just returns the old receipt. This is called an [[idempotency key]].`,
        python(
          `import itertools
counter = itertools.count(1)
receipts = {}
charged = 0

def pay(amount, key):
    global charged
    if key not in receipts:  # new key, so pay for real
        charged += amount
        receipts[key] = "R" + str(next(counter))
    return receipts[key]

same_key = True  # try False
for attempt in [1, 2, 3]:  # two replies got lost
    key = "order-42" if same_key else "try-" + str(attempt)
    print("receipt", pay(20, key))
print("charged:", charged)`,
          'Make up a new key for every attempt: set `same_key` to `False`.',
          'same_key = True ~> same_key = False',
          'charged: 60',
        ),
      ),
    ],
    [
      page(
        'Where the key comes from',
        `The key has to belong to the *intention* and not to the attempt. “Payment for order 42” is the same thing, no matter how often you try. A random number for each call would be useless.

And don't let the model make it up. It might write a new one the second time, because it likes variety. The program calculates it from the job and the step.`,
        labels('row', 'Job=travel-118|Step=pay|Order=42|Key=travel-118/pay/42'),
      ),
      page(
        'Produce the damage on purpose',
        `Two replies get lost here. Everything is set up so that this has no consequences. Break the protection to see what it was good for.`,
        sim(
          'retry',
          { index: 69 },
          'Turn off the key and the waiting. Cause three charges in three seconds.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'When there’s no key',
        `Not every service knows such keys. Then ask before you repeat: “Is there already a payment for order 42?” That's slower, and a small gap remains, but it's far better than trying your luck.

If you can't even ask, the agent shouldn't repeat anything with consequences. It writes down what it doesn't know, and a person has a look.`,
        cheat(
          'After a timeout',
          'Only reading: Just try again|The service knows keys: Same request, same key|No key, but you can ask: Look first, then repeat|Neither of them: Don’t repeat, report it as open|Never: Tell the user it failed',
        ),
      ),
    ],
  ),
  923: lesson(
    [
      page(
        'Save the game',
        `Three hours of a game, and then the power goes out. If you've saved, you're annoyed for a minute. If you haven't, you start from the beginning.

An agent works for a long time as well, and servers are restarted all the time. A [[checkpoint]] after each step says: up to here, everything is done. When the program comes back, it reads the last entry and goes on from there.`,
        strip('Seat|Payment|Ticket|Email', [1], 'done, saved|done, saved|start here|open'),
      ),
      page(
        'The gap between doing and noting',
        `However, there's an awkward moment. The money has been charged, and right then, the power goes out, *before* the note is written. After the restart, the journal says “not paid yet”.

Pull the plug at exactly that moment. Then find out what else you need besides the journal.`,
        sim(
          'durable',
          { journal: true },
          'Pull the plug right after the charge and before the note. Still, finish with one charge and one email.',
          'done=1 charges=1 mails=1 crashes>=1 redone>=1',
        ),
      ),
    ],
    [
      page(
        'What to write down',
        `A checkpoint holds everything that can't be calculated again. The answer of a model is part of that. If you ask it again after the restart, it might decide differently, and then half of the job follows plan A and the other half follows plan B.

So save what it said, and don't ask twice.`,
        tiles(
          'Results of tools=Receipt numbers, prices, IDs|Decisions of the model=Word for word, so nothing changes|Approvals=Who said yes to what|Not needed=Whatever can be read again for free',
        ),
      ),
      page(
        'Start again from the journal',
        `Many systems work like this today. They play the program from the beginning after a crash, but with a trick: for each step that's in the journal, they take the saved result and don't really do anything. That way, the code reaches the old spot within a moment.`,
        python(
          `journal = {"seat": "12A"}  # saved before the crash

def step(name, work):
    if name in journal:
        print(name, "-> from the journal")
        return journal[name]
    print(name, "-> really done")
    journal[name] = work()
    return journal[name]

# After a restart, the program simply starts at the top.
seat = step("seat", lambda: "12A")
receipt = step("charge", lambda: "R-1")
ticket = step("ticket", lambda: "T-" + seat)`,
          'The crash came later: add `"charge": "R-1"` to the journal.',
          'journal = {"seat": "12A"}  # saved before the crash ~> journal = {"seat": "12A", "charge": "R-1"}',
          'charge -> from the journal',
        ),
      ),
    ],
    [
      page(
        'How often to save',
        `After every little thing, or only at the end? The answer depends on what a step costs. If repeating it takes two seconds and changes nothing, you don't need a checkpoint. If it was expensive, slow or has an effect in the world, you do.`,
        tiles(
          'Reading a file=No. Reading again is cheaper than writing it down.|A model call=Yes, because the answer would be different the next time.|A payment=Before and after: first the key, then the receipt.|An hour of tests=Yes, with the version of the code that was tested.',
        ),
      ),
    ],
  ),
  924: lesson(
    [
      page(
        'Everyone calls back at once',
        `A radio station raffles off tickets, and the line breaks down. A minute later, ten thousand people call again, all at the same time. It breaks down again.

That's exactly how a server feels when it has a short problem and a thousand agents all try again after one second. It would have recovered, but nobody lets it. This even has a name: the *thundering herd*.`,
        strip('1000|0|1000|0|1000', [0, 2, 4], 'second 0||second 2||second 4'),
      ),
      page(
        'Wait longer each time',
        `The cure has two parts. First, wait twice as long after each failure: one second, two, four, eight. This is called [[exponential backoff]]. Second, add a bit of chance, so not everyone comes at the same moment.`,
        dial(
          'Try number',
          [1, 7, 3],
          (n) =>
            `After failure {}, the agent waits **about ${2 ** (n - 1)} ${n === 1 ? 'second' : 'seconds'}**. That adds up to ${2 ** n - 1} so far.`,
          (n) =>
            columns(
              Array.from({ length: n }, (_, i) => `${i + 1}:${2 ** i}`).join('|'),
              's',
              'Waiting time after each failure',
            ),
        ),
      ),
    ],
    [
      page(
        'Listen to the server',
        `Often you don't have to calculate anything. Many services send along when it's worth coming back: *Retry-After: 20*. Whoever ignores that and asks again after two seconds isn't faster. In the worst case, they get blocked.`,
        js(
          `const reply = { status: 429, retryAfter: 20 }
const attempt = 2

// The rule we made up ourselves
let wait = 2 ** attempt
// The server knows better, if it says something.
if (reply.retryAfter) wait = reply.retryAfter

const spread = 0.5 // up to half more, by chance
console.log('at least', wait, 's')
console.log('at most', wait * (1 + spread), 's')`,
          'The server says nothing: change `20` to `0`.',
          'retryAfter: 20 ~> retryAfter: 0',
          'at least 4 s',
        ),
      ),
      page(
        'The fuse in the basement',
        `If a cable is broken, a fuse switches it off. It doesn't try again a thousand times.

A [[circuit breaker]] does this for services. After five failures in a row, it opens, and all further calls fail at once, without asking the service. After a minute, it lets a single one through as a test. If that works, everything goes on as normal.`,
        loop('Closed: all calls go through|Open: no call goes through|Test: one call may try'),
      ),
    ],
    [
      page(
        'Meanwhile, somebody is waiting',
        `For the server, long pauses are lovely. For the person in front of the screen, they aren't. After ten seconds without a word, they close the window.

So the waiting needs a limit that comes from the *person*. For a chat, that's a few seconds and then an honest sentence: “The delivery service isn't answering at the moment. I'll write to you as soon as I know more.” A job at night can take an hour.`,
        lengths(
          'Chat answer:5|Report in the background:300|Job at night:3600',
          's',
          'How much waiting is reasonable, roughly',
        ),
      ),
    ],
  ),
  925: lesson(
    [
      page(
        'Flight booked, hotel full',
        `The flight is booked, the train is booked, and now the last hotel is gone. You can't turn back time. But you can cancel the flight and return the train ticket.

In a database, there's a button for this called *rollback*. Out in the world, there isn't. Each service has only its own “take it back”. A chain of steps, each with a counter-step, is called a [[saga]].`,
        links(
          'Reserve seat|Charge card|Print ticket',
          'Give seat back|Refund card|Void ticket',
          '0>0|1>1|2>2',
          'Step|Counter-step',
        ),
      ),
      page(
        'Backward, in reverse order',
        `If step three fails, the agent goes back: first the counter-step for two, then the one for one. The order matters, just like when you take off your shoes before your socks. Try it with a ticket that can't be printed.`,
        sim(
          'durable',
          { journal: true, keys: true, fails: 'ticket' },
          'The ticket fails for good. Make sure that in the end, no seat is blocked and nobody has paid.',
          'undone=1 charges=0 seats=0',
        ),
      ),
    ],
    [
      page(
        'Taking back isn’t undoing',
        `A refund isn't the same as “never paid”. On the statement, there are two lines, and it takes a few days. A canceled flight may cost a fee. An email can't be unsent at all. The best you can do is a second one with an apology.

So for every step, think beforehand: what does taking it back look like, what does it cost, and is there such a thing at all?`,
        labels(
          'row',
          'Seat on hold=Free. It even expires by itself.|Card charged=A refund. Takes days and is visible.|Ticket issued=Can be voided, often for a fee.|Email sent=Can’t be taken back. Only corrected.',
        ),
      ),
      page(
        'The point of no return comes last',
        `From that, a simple trick follows for the order. First whatever can be taken back easily, and at the very end whatever can't. The confirmation email comes after the payment, and never before it.

If you sort the steps like this, most failures happen while everything is still easy to fix.`,
        flip(
          'Email first=“Your trip is booked!” Two minutes later: “Sorry, it isn’t.”',
          'Email last=If something fails before that, nobody has been told anything wrong.',
          strip('Email|Hold seat|Charge|Ticket', [0]),
          strip('Hold seat|Charge|Ticket|Email', [3]),
        ),
      ),
    ],
    [
      page(
        'And if the counter-step fails?',
        `The refund service is down. Now half of the trip is canceled, and there's no way forward or back. This happens rarely, but it does happen.

Counter-steps are repeated until they work, for hours if necessary, always with the same key. And after a while, the case ends up on a list that a person looks at every morning. A list like that isn't a sign of a bad design. A design without one is.`,
        story(
          'At once=Refund fails.|After 1, 5 and 30 minutes=Next tries, with the same key.|After 4 hours=The case goes on the list for people.|Next morning=Ada takes care of it and writes down why.',
        ),
      ),
    ],
  ),
  926: lesson(
    [
      page(
        'The same chapter for the third time',
        `You're tired, and you read a paragraph. Then you read it again. The words come in, but nothing sticks. At some point, you notice that you aren't getting anywhere, and you close the book.

Agents get stuck as well. They search, find nothing, search for almost the same thing again. Each single step looks sensible. Only when you look at the whole run do you see that it's going in circles.`,
        thread(
          'call: search("refund rule")|result: []|call: search("rule for refunds")|result: []|call: search("refund rules")|result: []',
        ),
      ),
      page(
        'Notice it with a few lines',
        `Two things are easy to spot. The same call with the same input more than twice is almost always a circle. And if nothing new has turned up in the last few steps, something is wrong as well, even if every call looks different.`,
        python(
          `steps = [
    ("search", "refund rule", 0),
    ("search", "rule for refunds", 0),
    ("search", "refund rules", 0),
    ("open", "policy page", 3),
]
patience = 5  # try 3

nothing_new = 0
for tool, text, new_facts in steps:
    nothing_new = 0 if new_facts else nothing_new + 1
    print(tool, "|", text, "| new facts:", new_facts)
    if nothing_new >= patience:
        print("STOP: no progress, change something")
        break`,
          'Be less patient: set `patience` to `3`.',
          'patience = 5  # try 3 ~> patience = 3',
          'STOP: no progress',
        ),
      ),
    ],
    [
      page(
        'What counts as progress?',
        `“The agent is still working” isn't progress. A new fact is, or a test that now passes, or an open question that's been answered. If you want to notice a standstill, you need something to count.

For each kind of job, find one number that has to move. If it stands still for several steps, the agent has to change its approach.`,
        tiles(
          'Research=Open questions that have been answered|Programming=Tests that pass|Support=Facts about this order|Planning=Jobs that are done',
        ),
      ),
      page(
        'Ways out of the circle',
        `Stopping right away would be a shame, because often a push is enough. Go from the cheap measures to the expensive ones, and take one step up whenever it doesn't help.`,
        walk(
          'Tell it=“You’ve searched for this three times without a result. Try something different.”|Take it away=Switch off the tool that isn’t getting anywhere.|Fresh start=A new window with only the goal and the facts so far.|Bigger model=Sometimes the task is simply too hard for the small one.|A person=With a short report of what’s been tried.',
        ),
      ),
    ],
    [
      page(
        'Two agents who can’t agree',
        `It gets especially tricky with two. One writes, and the other one criticizes. “Shorter, please.” “Now it's too short.” “Longer, please.” Both are doing their job perfectly, and it never ends.

Here, no single agent notices the circle. The program around them has to count the rounds, and after two or three, it takes the better version or asks a person.`,
        loop('Writes a version|“Too long”|Shortens it|“Too short”'),
      ),
    ],
  ),
  927: lesson(
    [
      page(
        'Handing over the night shift',
        `In a hospital, the night shift doesn't say “It was a rough night, good luck!” It says: “Room 4, fever since two o'clock, medication given at three, please check again at eight.”

When an agent can't go on, the person who takes over needs exactly that. What was the goal, what's done, what isn't, and what should happen next? A good handover takes a minute to read and saves an hour of searching.`,
        compare(
          'Useless=“An error occurred. Please contact support.”',
          'Useful=“Order 42: refund of $20 is open. The payment service hasn’t answered since 9:05. Please check whether R-77 went through.”',
        ),
      ),
      page(
        'Four lines are enough',
        `Always use the same form, so that people know where to look. The third line is the one that most agents leave out. Yet it's the most important: what do we *not* know?`,
        labels(
          'stack',
          'Goal=Refund $20 for order 42|Done=Order checked, approval by Ada at 9:02|Unknown=Whether the payment R-77 went through|Next=Look up R-77 with the bank before trying again',
        ),
        flip(
          'Without the unknown=“Refund failed.” Somebody pays it again by hand.',
          'With the unknown=“Status unclear, look up R-77 first.” Nobody pays twice.',
        ),
      ),
    ],
    [
      page(
        'When is it time?',
        `Too early, and the agent is no help. Too late, and the customer has been going in circles for ten minutes. Three signs speak for handing over: it isn't allowed to do what's necessary, it isn't getting anywhere, or the person asks for a human.

The third one is the easiest to spot, and it's still ignored all the time. Whoever wants to talk to a person should get one.`,
        branch(
          'Does the person ask for a human?{yes~Hand over now;no~Is the next step allowed?{no~Hand over with a suggestion;yes~Any progress lately?{yes~Go on;no~Hand over with a report}}}',
        ),
      ),
      page(
        'Build the report from the log',
        `Don't let the model write the handover from memory. It likes to leave out what was embarrassing. Let your program put the facts together, and the model may add one sentence at the top.`,
        js(
          `const log = [
  { step: 'check order', state: 'done' },
  { step: 'approval', state: 'done' },
  { step: 'payment R-77', state: 'no answer' },
]
const next = { 'no answer': 'look it up before repeating' }

// The report comes from the log and not from the model.
for (const { step, state } of log) {
  const hint = next[state]
  console.log(state === 'done' ? 'DONE    ' : 'UNKNOWN ', step)
  if (hint) console.log('  -> ' + hint)
}`,
          'The payment went through: change `’no answer’` in the log to `’done’`.',
          "'payment R-77', state: 'no answer' ~> 'payment R-77', state: 'done'",
          'DONE     payment R-77',
        ),
      ),
    ],
    [
      page(
        'And back again',
        `The person has solved it. And now? If they simply close the ticket, the agent learns nothing, and tomorrow it hands over the same thing.

Let the person write down in one sentence what helped. Once a week, somebody goes through the list. What turns up often becomes a new tool, a better description or another line in the policy. That's how the number of handovers goes down.`,
        loop('Agent gets stuck|Person solves it|One sentence about why|Tool or rule is improved'),
      ),
    ],
  ),
  928: lesson(
    [
      page(
        'The brief: a trip that hangs together',
        `“Our agent books flight, hotel and train in one go. Either all of it, or nothing.” Three companies, three systems, and none of them knows about the others. Each can fail, answer late or not at all.

A question to ask right away: how long may it take? If the customer is watching, it's seconds. If a confirmation by email is enough, you've got minutes, and that makes everything easier.`,
        waffle('All three work:91|One fails:8|Status unclear:1'),
      ),
      page(
        'One case in a hundred',
        `The 91 are easy, and the 8 need counter-steps. But an interview is about the one. At 10,000 trips a month, that's a hundred people of whom nobody knows whether they've paid.`,
        sql(
          `-- Which bookings are hanging?
SELECT trip, step, minutes
FROM steps
WHERE state = 'sent' -- sent, but no answer yet
  AND minutes > 60;`,
          'Look earlier: change `60` to `10`.',
          'minutes > 60 ~> minutes > 10',
          '17 | hotel | 14',
          'steps(trip, step, state, minutes): 17, flight, done, 15; 17, hotel, sent, 14; 18, flight, sent, 95; 19, train, sent, 2',
        ),
      ),
    ],
    [
      page(
        'The order is half the solution',
        `First hold everything that can be held for free, then pay, then tell the customer. If the train is full, nobody has paid yet. Only between payment and ticket does it get tight, and that's where the counter-steps are.`,
        wire(
          'Agent:0:0|Journal:1:0|Flight:2:0|Hotel:2:1|Payment:1:1|Customer:0:1',
          '0>1 Write down every step|1>2 Hold, with a key|1>3 Hold, with a key|1>4 Pay, with a key|4>1 Receipt|0>5 Confirmation, at the very end',
          [1],
        ),
      ),
      page(
        '“The server dies after the payment”',
        `This follow-up is almost certain to come. Go through it slowly and name the moment exactly. Then the solution is easy.`,
        walk(
          'Crash=The money is gone, and the receipt isn’t in the journal.|Restart=The journal says: payment sent, no receipt.|Repeat=The same payment with the same key.|Answer=The service recognizes the key and returns the first receipt.|Go on=The receipt goes into the journal, and the ticket is next.',
        ),
      ),
    ],
    [
      page(
        'What to look at in the morning',
        `Nobody believes a design that never fails. So say what happens to the remaining cases, and who sees them. Three numbers are enough for a good overview, and each has somebody who takes care of it.`,
        cheat(
          'The morning look',
          'Open for over an hour: Should be zero. A person looks at each one|Counter-steps yesterday: If there are suddenly twice as many, a partner has a problem|Repeats per booking: If they go up, a service is getting slow|Double payments: Zero, always. Otherwise a key is missing',
        ),
      ),
    ],
  ),
}
