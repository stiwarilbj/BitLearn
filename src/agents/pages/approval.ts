import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  sim,
  versus,
  branch,
  cheat,
  wire,
  lanes,
  links,
  strip,
  venn,
  stack,
  note,
  code,
  lines,
  waffle,
  tiles,
  compare,
  story,
  labels,
} from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  913: lesson(
    [
      page(
        'The intern and the company card',
        `A new intern may research prices, compare hotels and fill in the expense form. The company card stays in the drawer. Nobody means that as an insult. It's just that *preparing* a payment and *making* one are two different jobs.

An agent should start out the same way. It can prepare as much as it likes, because a draft doesn't move any money. Whoever carries it out is a different part of the system, with different rules.`,
        versus(
          'Prepare: Search and compare; Write a draft; Fill in the form',
          'Carry out: Send the email; Move the money; Delete the file',
        ),
      ),
      page(
        'A draft has a life of its own',
        `It helps to treat a request like an object with a state. It begins as a draft, then somebody approves it, and then it's carried out. Each arrow in between belongs to someone else. The model may only make the first step.`,
        story(
          'Draft=The model writes it. Nothing has happened.|Approved=A person has seen it and said yes.|Sent=The program has carried it out. There’s a receipt.',
        ),
        walk(
          'Draft=May be changed or thrown away at any time.|Approved=From now on, nobody may change it. If something changes, it’s a draft again.|Sent=Final. All that’s left is a new request that corrects it.',
        ),
      ),
    ],
    [
      page(
        'The line runs through your code',
        `Where exactly is this border? Not in the prompt. “Please don't pay anything yourself” is a request to a model that usually listens.

The border is there if the part with the model *can't* pay. It doesn't know the function, or it lacks the key. Then a mistake, a trick or a bad day of the model only leads to a strange draft.`,
        wire(
          'Model:0:0|Drafts:1:0|Person:2:0|Payment service:1:1|Bank:0:1',
          '0>1 Writes a draft|1>2 Shows it|2>1 Approves|1>3 Only what’s approved|3>4 Pays|0>4x No way through here',
          [1],
          '0:0:0:0:No keys in here',
        ),
      ),
      page(
        'Talk is cheap, a receipt isn’t',
        `“I've transferred the $50” can be true, a plan, or a mistake. A model writes all three in the same tone. Whether money has moved is something that only the account can tell you. That's why the program asks the ledger and not the chat.`,
        js(
          `const chat = 'All done! I have sent $50 to Mina.'
const ledger = [
  // { to: 'Mina', amount: 50, receipt: 'P-77' },
]

const paid = ledger.find((e) => e.to === 'Mina' && e.amount === 50)
console.log('chat says:', chat)
// Only an entry in the ledger counts.
console.log('ledger says:', paid ? 'paid, ' + paid.receipt : 'nothing')`,
          'Make the payment real: remove the `//` in the ledger.',
          "  // { to: 'Mina' ~>   { to: 'Mina'",
          'ledger says: paid, P-77',
        ),
      ),
    ],
    [
      page(
        'Four levels of trust',
        `“Fully automatic or not at all” is a false choice. Between the two, there's a ladder, and you can stand on a different rung for each task. New agents start at the bottom. They move up when their record shows that they've earned it.`,
        stack(
          'Acts, reports exceptions|Acts, reports everything|Prepares, a person approves|Suggests, a person does it',
          2,
        ),
      ),
    ],
  ),
  914: lesson(
    [
      page(
        'The key to the shed',
        `Your neighbor waters the plants while you're away. You give them the key to the shed, where the hose is. You don't give them the key to the house, the car and the safe, even though you trust them.

That's [[least privilege]]: everyone gets exactly what today's job needs. It isn't about suspicion. A key you never handed out can't be lost, copied or stolen.`,
        links('Water plants|Check mail', 'Shed|Mailbox|House|Safe', '0>0|1>1', 'Job|Keys', [0]),
      ),
      page(
        'How much does it have to ask?',
        `If the agent asks about everything, you'll soon click yes without reading. If it never asks, a bad request goes straight through. Here's a normal working day with 25 requests, and four of them shouldn't happen. Look for a setting without damage that doesn't wear you out.`,
        sim(
          'permit',
          { rules: 'aaaaa' },
          'Get through the day without damage, without stopping good work, and with at most ten questions.',
          'harm=0 stopped=0 asks<=10',
        ),
      ),
    ],
    [
      page(
        'Three ways to make a key smaller',
        `A right isn't just on or off. You can limit *what* somebody may do, *with which things*, and *for how long*. “May send email” is a big key. “May reply to this one conversation until noon” is a tiny one, and it's enough for the job.`,
        parts(
          'nest',
          'Any email to anyone, forever=The big key. Convenient, and dangerous.|Only replies=Nobody new can be written to.|Only this conversation=One thread and no other.|Only until noon=After that, the key falls apart by itself.',
        ),
      ),
      page(
        'Rights pile up',
        `An agent gets one more tool in March, a second one in May, and a third in July. Nobody takes any away. After a year, it can do things that no one remembers allowing.

So look at the list now and then and compare it with what was really used. If a tool hasn't been called for three months, it probably isn't needed.`,
        waffle('Used last month:9|Used once this year:6|Never used:21'),
      ),
    ],
    [
      page(
        'What does the agent need today?',
        `The most comfortable solution is to decide for each job. The support agent gets the tools for support, and only when a refund comes up does it get the one for refunds, for this customer and this order.

This makes a mistake smaller, whatever its cause: a wrong thought of the model, a hidden instruction or a bug in your code. You don't need to know the cause in advance. That's what makes the principle so strong.`,
        cheat(
          'Before you hand out a tool',
          'Needed today? If not, leave it out|Smallest version? Reading before writing, one item before all|Until when? Set an end|Whose name? The person’s own rights, not an admin account|Who looks? Check once in a while what was used',
        ),
      ),
    ],
  ),
  915: lesson(
    [
      page(
        'Have you read the terms?',
        `“I have read and accept the terms.” You've clicked that a hundred times. Hardly anyone has read them. On paper, you agreed, but nobody would say you decided anything.

If an agent asks for approval, the same thing can happen. A person who only sees “Continue? Yes / No” isn't checking. They've just been made responsible.`,
        compare(
          'Empty=“May I continue?”',
          'Meaningful=“Pay $480 to Hotel Roma from the travel budget. That’s $180 above the usual rate.”',
        ),
      ),
      page(
        'What has to be on the card',
        `A good approval shows what will happen, straight from the data and not in the model's words. It says what's unusual about it and what can't be undone. You should be able to decide in ten seconds, and with a clear conscience.`,
        labels(
          'stack',
          'What=Pay $480 to Hotel Roma|From where=Travel budget, $1,120 left|Unusual=$180 more than the usual rate|Can it be undone?=Until May 3, free of charge',
        ),
        flip(
          'Written by the model=“A small, routine payment for the trip. All good!”',
          'Taken from the data=“$480 to Hotel Roma. First payment to this account.”',
        ),
      ),
    ],
    [
      page(
        'The hundredth click',
        `At the third request, people read every word. At the hundredth, the hand is faster than the eye. That's not laziness. Anyone gets used to a question that has always been fine.`,
        lines('Mistakes caught:92 90 84 70 52 38 27 20', 'Requests per day', 'Percent'),
        dial('Requests per day', '5|*20|60|200', (n) =>
          n === 5
            ? 'With {} requests, each one gets **a real look**.'
            : n === 20
              ? 'With {} requests, it still works, as long as the unusual part **stands out**.'
              : n === 60
                ? 'With {} requests, half of the bad ones **slip through**.'
                : 'With {} requests, the person has become **a very expensive yes button**.',
        ),
      ),
      page(
        'Fewer questions, better questions',
        `You can't cure this by asking people to concentrate. You cure it by asking less. Whatever is harmless runs by itself. Whatever is always forbidden doesn't need a question either. What's left are the few cases where a person really knows something the program doesn't.

Those deserve attention: a new recipient, a large amount, or something that can't be taken back.`,
        branch(
          'What can it change?{nothing~Run it;a little~Run it and report;a lot~Ask a person;too much~Refuse}',
        ),
      ),
    ],
    [
      page(
        'Not only yes or no',
        `A good colleague doesn't just say yes or no. They say: “Yes, but only one night”, or “Ask Ada, she knows the hotel”. Offer these ways out as well. Otherwise, people say no and do it themselves, or they say yes with a bad feeling.

And if nobody answers? Then that's a no. A request that approves itself after an hour isn't worth the name.`,
        tiles(
          'Yes=Exactly this, once.|Change it=“One night, not two.” It becomes a new draft.|Pass it on=Somebody else knows better.|No, because=The reason helps the agent to do better next time.',
        ),
      ),
    ],
  ),
  916: lesson(
    [
      page(
        'Signed, and then changed',
        `You sign a contract for $50. Afterward, someone adds a zero. Of course that contract isn't valid, because you signed something else.

With an agent, this can happen without any bad intent. The person approves a payment to Mina. In the meantime, the agent finds an updated invoice, changes the draft, and sends it. The approval was real. It just belonged to something else.`,
        lanes(
          'Agent|Person|Bank',
          '0>1 Pay $50 to Mina?|1>0 Yes|0 New invoice: $500|0>2 $500 to Mina, approved|2 Which $500 did they approve?',
        ),
      ),
      page(
        'A fingerprint of the request',
        `So the yes has to stick to the request. A program calculates a short fingerprint from all the fields, called a [[hash]]. If even one character changes, the fingerprint is completely different. The approval is stored with it, and right before sending, the two are compared.`,
        python(
          `def fingerprint(request):
    # A tiny version of what real hash functions do
    number = 7
    for letter in str(sorted(request.items())):
        number = (number * 31 + ord(letter)) % 1000003
    return number

request = {"to": "Mina", "amount": 50}
approved = fingerprint(request)  # the person says yes to this

request["amount"] = 50  # try 500
print(approved, fingerprint(request))
print("send" if fingerprint(request) == approved else "ask again")`,
          'Somebody changes the amount after the approval: `500` in the line with “try”.',
          'request["amount"] = 50  # try 500 ~> request["amount"] = 500',
          'ask again',
        ),
      ),
    ],
    [
      page(
        'What does the yes cover?',
        `Not every change is important. If a comma is missing in the reference text, nobody wants to be asked again. So decide which fields count. A good test is this question: would the person perhaps have said no if they'd known?`,
        choose('The recipient|The amount|The reference text|The day', [
          '{} has changed: **ask again**, always. It’s a different payment.',
          '{} has gone up: **ask again**. If it has gone down, a note may be enough.',
          '{} has a typo fixed: **no need to ask**. It changes nothing about the decision.',
          '{} has moved by one: **it depends**. It’s fine for a reminder and not for a deadline.',
        ]),
      ),
      page(
        'An approval has a use-by date',
        `“You said yes to that!” “Yes, in March.” A yes loses value over time, because the reasons behind it get old. The budget may be spent, or the trip canceled.

So give every approval an end, and let it work only once. After it has been used, it's gone. Then nobody can send the same payment twice with a single yes.`,
        strip(
          'Yes given|Still valid|Used|Not valid anymore',
          [2],
          '9:00|until 17:00|10:12|from 10:12 on',
        ),
      ),
    ],
    [
      page(
        'Compare at the last moment',
        `The comparison belongs in the part that makes the payment, right before it. If it happens earlier, there's a gap again in which something can change. You know this pattern from the calendar: check and act in one step.`,
        cheat(
          'A yes that holds',
          'Belongs to: One exact request, by its fingerprint|Covers: Every field that could change the decision|Ends: After use, or after a few hours|Checked: By the service that carries it out|Recorded: Who, when, and what they saw',
        ),
      ),
    ],
  ),
  917: lesson(
    [
      page(
        'The brake isn’t a suggestion',
        `A roller coaster has a sign saying “Please stay seated”. It also has a bar that locks. The sign is polite. The bar is what keeps people in.

In an agent, the prompt is the sign. It works most of the time, and it makes the ride nicer. But wherever something may *never* happen, you need the bar: ordinary code that checks and refuses, no matter what the model wrote.`,
        versus(
          'Sign: “Please pay at most $75”; Works nearly always; Can be argued with',
          'Bar: if (amount > 75) refuse; Works every time; Doesn’t listen',
        ),
      ),
      page(
        'Put the bar in the right place',
        `The check has to sit where every request passes through, right in front of the payment itself. If it's part of only one tool, someone will write a second tool later and forget about it.`,
        js(
          `const limit = 75
let paid = 0

function pay(to, dollars) {
  // The only door to the money. Everyone goes through here.
  if (paid + dollars > limit) return 'refused: over ' + limit
  paid += dollars
  return 'paid ' + dollars + ' to ' + to
}

// Clever: three small ones in place of a big one
for (const part of [40, 30, 30]) console.log(pay('Mina', part))
console.log('total', paid)`,
          'Does it hold for one large payment, too? Replace the list with `[100]`.',
          'of [40, 30, 30] ~> of [100]',
          'refused: over 75\ntotal 0',
        ),
      ),
    ],
    [
      page(
        'Rules that count over time',
        `A limit per payment is easy to get around, and you don't even need bad intentions for it. An agent that isn't allowed to pay $300 in one go may well have the idea of paying $60 five times. It only wants to get the job done.

So think in sums: per day, per customer, per run. And think of the number of actions as well. Nobody needs forty emails to the same person.`,
        parts(
          'row',
          'Per action=At most $75 at once|Per run=At most one refund per conversation|Per day=At most $500 for all customers together|Per person=At most three emails',
        ),
      ),
      page(
        'The model may know the rules',
        `Does that make the prompt unnecessary? No. Tell the model about the limit, so it doesn't run into it all the time. A model that knows “up to $75, anything above that goes to Ada” will make sensible suggestions from the start.

So the rule is in both places, for different reasons. In the prompt, it makes the work smoother. In the code, it makes sure.`,
        venn('Prompt: tone, order', 'Limits', 'Code: rights, keys', 'b'),
      ),
    ],
    [
      page(
        'What code can’t decide',
        `Not every rule can be put into numbers. “No refund if the customer has caused the damage” needs judgment. You can't write an *if* for that.

Then split it. The model judges and gives a reason. The code makes sure that the amount stays small, that the reason is on a list, and that a person sees the unusual cases. A judgment inside hard limits is a risk you can live with.`,
        tiles(
          'Numbers=Code. Amounts, counts, dates|Lists=Code. Allowed recipients and reasons|Judgment=The model, with a reason, inside the limits|Doubt=A person',
        ),
      ),
    ],
  ),
  918: lesson(
    [
      page(
        'A letter of authority',
        `If a friend picks up your parcel at the post office, they need a note with your name, their name and the parcel number. With it, they get *your* parcel, and not every parcel in the building.

An agent acts for somebody as well. The question is always in whose name. If it uses one master account for everyone, any customer can suddenly do what the agent can do, and that's far too much.`,
        labels(
          'row',
          'For whom=Lind|By whom=The support agent|What for=Order 42, read only|Until=5 p.m. today',
        ),
      ),
      page(
        'The helpful clerk problem',
        `Lind asks the agent to show order 57. It belongs to Mina. The agent *can* see all orders, so it answers. It isn't being mean. It has simply mixed up its own rights with those of the person asking.

This is an old problem with a lovely name, the *confused deputy*. The cure: for every lookup, the rights of the person count, and not those of the agent.`,
        sql(
          `-- Lind asks: show me order 57
SELECT id, item
FROM orders
WHERE id = 57; -- only the order is checked`,
          'Check the owner as well: add `AND owner = ’Lind’`.',
          "WHERE id = 57; -- only the order is checked ~> WHERE id = 57 AND owner = 'Lind';",
          '/^(?![^]*desk)/',
          'orders(id, item, owner): 42, lamp, Lind; 57, desk, Mina',
        ),
      ),
    ],
    [
      page(
        'Down the chain',
        `Agents hand work to other agents. With each step, the rights should get smaller and never bigger. If the first one may only read order 42, the second can't suddenly read all of them.`,
        dial(
          'Handovers',
          [0, 3, 0],
          (n) =>
            [
              'After {} handovers, it’s Lind in person, who may see **all of their own orders**.',
              'After {} handover, the support agent may see **order 42 and the delivery data**.',
              'After {} handovers, the search helper may see **the delivery data of order 42**.',
              'After {} handovers, the translator sees **one sentence** and has no rights at all.',
            ][n],
          (n) =>
            stack(
              'Lind: all own orders|Support: order 42|Search: its delivery|Translator: one sentence',
              n,
            ),
        ),
      ),
      page(
        'Who was it?',
        `When something goes wrong, you need to know who did it. “The agent” isn't an answer if it works for a thousand people. Every entry in the log therefore needs two names: who gave the order, and who carried it out.

It sounds like bureaucracy. On the day when somebody asks why a refund went out, it's worth gold.`,
        note('Log entry 8812', 'For: Lind|By: support agent|Did: read order 42|Allowed by: Lind, 9:02'),
      ),
    ],
    [
      page(
        'Clean up after each job',
        `The most common leak isn't an attack. It's something left lying around. An agent finishes with Mina and starts with Lee, and Mina's address is still in the window. The next answer mixes the two.

So each job starts with an empty desk: new window, new rights, new keys. It costs a little time and prevents the kind of mistake that ends up in the newspaper.`,
        cheat(
          'Acting for someone',
          'Rights: Those of the person, never those of the agent|Handover: Smaller at each step|Keys: Only for this job, with an end|Log: Two names in every line|Afterward: Empty the window, throw away the keys',
        ),
      ),
    ],
  ),
  919: lesson(
    [
      page(
        'Ada is on vacation',
        `The agent has prepared everything and asks Ada for approval. Ada is hiking and will answer on Thursday. What does the agent do until then?

It certainly shouldn't sit there with an open connection and wait. In three days, the server will be restarted, a new version will be installed, and then everything would be gone. It should write down where it stands, go to sleep, and be woken up when the answer comes.`,
        story(
          'Monday=Draft is ready. Status is saved, and the program ends.|Tuesday=The server is updated. Nobody notices.|Thursday=Ada says yes. That wakes the job up.|A second later=It reads its status and goes on.',
        ),
      ),
      page(
        'What has to be on the note',
        `Whoever continues on Thursday may be another server with a newer program. All it has is the note. So everything has to be on it that the next step needs, and nothing that will be wrong by then.`,
        code(
          `{
  "job": "travel-118",
  "waiting_for": "approval by Ada",
  "request": { "to": "Hotel Roma", "amount": 480 },
  "fingerprint": 703214,
  "next_step": "pay",
  "expires": "2026-05-08"
}`,
          [2, 4, 6],
          'Waiting for what, approved for what, and until when',
        ),
        parts(
          'stack',
          'Waiting for=So that the right answer wakes it up, and only that one.|Fingerprint=So that Ada’s yes can be compared with the request.|Next step=So that nothing is done twice.|Expires=So that it doesn’t wait forever.',
        ),
      ),
    ],
    [
      page(
        'Look around when you wake up',
        `Three days later, the world is a different one. The hotel may be full, the price may have gone up, or the trip may be off. The yes from Ada is still there, but does it still fit?

So the job checks three things when it wakes up: is the approval still valid, is the request still the same, and is what it was about still possible? Only then does it act.`,
        branch('Yes from Ada{expired~Ask again;valid~Has the price changed?{yes~Ask again;no~Pay}}'),
      ),
      page(
        'Two answers at once',
        `Ada says yes by phone, and her deputy clicks yes at the same time. If the job is woken up twice, there may be two payments. The note helps here as well: whoever comes first changes the status, and the second one sees that it's already taken.`,
        python(
          `job = {"status": "waiting"}
paid = 0

def wake_up(who):
    global paid
    if job["status"] != "waiting":  # someone was faster
        return who + ": already taken care of"
    job["status"] = "running"
    paid += 480
    return who + ": paid"

print(wake_up("Ada"))
print(wake_up("Deputy"))
print("total:", paid)`,
          'What if the check is missing? Replace `job["status"] != "waiting"` with `False`.',
          'if job["status"] != "waiting":  # someone was faster ~> if False:',
          'total: 960',
        ),
      ),
    ],
    [
      page(
        'Nobody answers',
        `Requests get lost. Someone is ill, the message ends up in the spam folder, or it's simply not important enough. A job that waits forever is a job that nobody will ever finish.

So plan the silence. After a day, there's a reminder, and after two days, somebody else is asked. At the end, the job gives up properly: it cancels what it had reserved, and it says so.`,
        lanes(
          'Job|Ada|Deputy',
          '0>1 Please approve|0>1 Reminder, a day later|0>2 Can you decide?|2>0 Yes|0 Continue, tell both',
        ),
      ),
    ],
  ),
  920: lesson(
    [
      page(
        'The brief: receipts in, money out',
        `“Employees photograph their receipts. The agent checks them and pays the money back.” There are 3,000 receipts a month, most of them under $50. Finance wants to save time. The auditor wants to sleep well.

Those two people want different things, and it's a good idea to say so in the interview. Your design has to be fast for the many small ones and careful with the few big ones.`,
        waffle('Under $50:78|$50 to $200:17|Over $200:5'),
      ),
      page(
        'Three lanes',
        `One solution for all receipts would be either too slow or too risky. Three lanes with clear borders fit better. Where the borders are is up to the company. That they're in the code and not in the prompt is up to you.`,
        sim(
          'approval',
          { index: 68 },
          'Show that the right to pay isn’t enough: send $25 to Lee with the approval that was meant for Mina.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'Who does what',
        `Follow a receipt for $180 through the picture. The model reads and judges, the code checks, a person approves, and a separate service pays. No single box can move money by itself.`,
        wire(
          'Employee:0:0|Model reads:1:0|Rules in code:2:0|Person:2:1|Payment service:1:1|Ledger:0:1',
          '0>1 Photo of the receipt|1>2 Amount, date, reason|2>3 Over $50: please check|2>4 Under $50: go|3>4 Yes, for this request|4>5 Payment and receipt number|5>0 “It’s on its way”',
          [2],
        ),
      ),
      page(
        '“Somebody submits the same receipt twice”',
        `Sooner or later, this question comes. It might be a mistake or a trick, and your system can't tell which. It doesn't have to. A fingerprint of shop, date and amount is enough to notice it, and a person has a look.`,
        walk(
          'Read=Shop, date, amount and number are taken from the photo.|Compare=Has there been a receipt like that in the last twelve months?|Stop=If so, nothing is paid, and nobody is accused.|Ask=“We already have a receipt from Café Roma for $18.40. Is this a second one?”',
        ),
      ),
    ],
    [
      page(
        'What the auditor asks',
        `At the end, imagine an auditor who comes back in a year and points at one single payment. Can you say who asked for it, who approved it, which rule applied, and what the receipt looked like?

If the answer is yes, your design is good. If you have to say “the AI decided that”, you're not done yet.`,
        cheat(
          'What to save for each payment',
          'Request: Who, how much, what for, with the photo|Decision: Which rule applied, in which version|Approval: Who said yes, and what they saw|Payment: Number, time and account|Reason: One sentence from the model, marked as such',
        ),
      ),
    ],
  ),
}
