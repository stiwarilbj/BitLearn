import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  sim,
  versus,
  cheat,
  thread,
  wire,
  links,
  strip,
  stack,
  note,
  code,
  runs,
  formula,
  columns,
  waffle,
  tiles,
  compare,
  lengths,
  labels,
} from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  1049: lesson(
    [
      page(
        'What takes so long at the doctor’s?',
        `Two hours at the doctor's. The examination took four minutes. If the doctor examined you twice as fast, you'd be home two minutes earlier.

With slow agents, people like to guess: “It must be the model.” Maybe. But maybe it's a search that takes eight seconds each time, or a report that nobody needs. So before you speed anything up, take a stopwatch and measure every single step.`,
        lengths('Waiting room:96|Paperwork:15|Examination:4|Coat on:5', 'min'),
      ),
      page(
        'A run under the magnifying glass',
        `Here you see one single run from left to right, with a bar for each step. This way of drawing is called a [[trace]], and each bar is a *span*. Look at where the long bars are, and then get the whole run under 25 seconds.`,
        sim(
          'spans',
          { turns: 5 },
          'Leave the number of turns at five and get the run under 25 seconds.',
          'seconds<25 turns=5',
        ),
      ),
    ],
    [
      page(
        'Three kinds of waiting',
        `Nearly all the time in an agent goes into three things. *Reading*: the model takes in everything in the window. *Writing*: it produces its answer, word by word, and that's slow. *Tools*: somebody else is working, and the agent waits.

For each, something different helps. If you mix them up, you'll be improving the wrong thing.`,
        labels(
          'row',
          'Reading=Grows with everything in the window. Helps: shorter results, and keeping the beginning.|Writing=Grows with the length of the answer. Helps: shorter answers or a smaller model.|Tools=Depends on others. Helps: running side by side, or keeping results.',
        ),
      ),
      page(
        'Not the average, please',
        `“On average, it takes six seconds.” For most people, it takes four, and for some, it takes forty. The average doesn't describe anyone.

That's why you sort all the times and look at two spots: the middle one, called *p50*, and the one that 95 out of 100 stay below, called [[p95]]. The second one tells you how your unhappy customers are doing.`,
        python(
          `seconds = [3, 4, 4, 4, 5, 4, 3, 4, 5, 40]
seconds.sort()

average = sum(seconds) / len(seconds)
middle = seconds[len(seconds) // 2]
slow_one = seconds[int(len(seconds) * 0.95)]

print("average:", average)
print("p50:", middle)
print("p95:", slow_one)`,
          'The slow one gets faster: replace `40` with `8`. Which numbers move?',
          '5, 40] ~> 5, 8]',
          'p95: 8',
        ),
      ),
    ],
    [
      page(
        'What it feels like',
        `The clock isn't everything. Twelve seconds in front of a blank screen feel endless. If the first words appear after one second, the same twelve seconds are fine, because you're already reading.

So there are two numbers for speed: when does something *start*, and when is it *finished*? In a chat, the first one matters more. For a job in the background, only the second one does.`,
        compare(
          'All at the end=Nothing for 12 seconds, then everything.',
          'Bit by bit=First words after 1 second, and finished after 12.',
          runs('You see:- - - - - all'),
          runs('You see:a b c d e f'),
        ),
      ),
    ],
  ),
  1050: lesson(
    [
      page(
        'The letter that gets longer',
        `Two pen pals have a strange habit. With each letter, they include copies of *all* earlier ones, so the other person knows what it's about. The first envelope is thin. The twentieth is a parcel.

That's exactly how an agent talks to its model. The model remembers nothing between two calls, so everything is sent again each time. What gets longer isn't only the conversation. It's also every single call in it.`,
        columns(
          'Turn 1:4|Turn 2:7|Turn 3:10|Turn 4:13|Turn 5:16|Turn 6:19',
          'k',
          'Thousand tokens per call, for a run with long tool results',
        ),
      ),
      page(
        'Twice as long, more than twice the price',
        `If every call were the same size, eight turns would cost twice as much as four. But each one brings the whole past along. Add it up yourself.`,
        python(
          `start = 4000   # rules and tools
per_turn = 3000  # added by each turn
turns = 5  # try 10

sent = 0
window = start
for turn in range(turns):
    sent += window  # the whole window is sent again
    window += per_turn

print("turns:", turns)
print("tokens sent:", sent)
print("cost: $", round(sent * 3 / 1_000_000, 2))`,
          'Double the number of turns to `10`. How many times more does it cost?',
          'turns = 5  # try 10 ~> turns = 10',
          'tokens sent: 175000',
        ),
      ),
    ],
    [
      page(
        'What you pay for',
        `Providers charge for each token, and *writing* costs several times as much as *reading*. Still, with agents, reading usually makes up the larger part of the bill, simply because so much is read again and again.`,
        formula(
          '50,000 read:tokens in|×|$3 per million:price|+|750 written:tokens out|×|$15 per million:price|=|16 ¢:one run',
        ),
      ),
      page(
        'Three levers on the bill',
        `The formula shows where you can start. Fewer turns, less text per turn, or a lower price per token. The first one is the strongest, because each turn that's saved also makes all later ones cheaper.`,
        choose('Fewer turns|Less text|A lower price', [
          '{}: one tool that does three things at once, or several calls in one go. **Strongest lever.**',
          '{}: tool results with 500 and not 3,000 tokens. **Often the easiest one.**',
          '{}: keep the beginning, or let a small model do the easy steps. **Works everywhere.**',
        ]),
      ),
    ],
    [
      page(
        'Cents per solved case',
        `“Three cents per call” says little. An agent that needs three cents and solves half of the cases may be more expensive than one that needs ten and solves nearly all of them, because a person has to do the rest.

So count what a *solved* case costs, with everything: failed attempts, repeats, and the minutes of the people who step in.`,
        compare(
          'Cheap agent=3¢ per case, half go to a person at $4. Makes $2.03.',
          'Good agent=10¢ per case, a tenth go to a person. Makes $0.50.',
        ),
      ),
    ],
  ),
  1051: lesson(
    [
      page(
        'Bookmark in a thick book',
        `You're reading a novel. Each evening, you open it at the bookmark and read on. Nobody starts at page one every night.

A model does, unless you arrange for a bookmark. With [[prompt caching]], the provider keeps what the model has worked out for the beginning of the text. If the next call starts with *exactly the same* text, it goes on from there. What's been kept costs about a tenth of the normal price at several providers.`,
        strip('Rules|Tools|Turn 1|Turn 2|New question', [4], 'kept|kept|kept|kept|read'),
      ),
      page(
        'One character, and it’s gone',
        `The comparison is strict and runs from front to back. At the first difference, it ends, and everything after that has to be read again. A clock at the top of the prompt is enough to make the whole thing useless.`,
        js(
          `const rules = 'You are a helpful support agent. Refunds up to $75.'
const chat = 'Lind: Where is my parcel?'
const clockFirst = true // try false

const prompt = (time) =>
  clockFirst ? time + rules + chat : rules + chat + time

const before = prompt('09:01')
const now = prompt('09:02')
let same = 0
while (now[same] === before[same]) same++ // compare from the front

console.log('kept:', Math.round((100 * same) / now.length) + '%')`,
          'Put the time at the end: set `clockFirst` to `false`.',
          'clockFirst = true // try false ~> clockFirst = false',
          'kept: 99%',
        ),
      ),
    ],
    [
      page(
        'Sort by how often it changes',
        `From this, an order follows almost by itself. Whatever never changes goes to the top, and whatever is different each time goes to the bottom. The rules are at the top, then the tools, then the conversation, and the time at the very end.`,
        stack(
          'Rules, the same for everyone|Tool descriptions|Facts about this customer|Conversation so far|New message and time',
          4,
        ),
      ),
      page(
        'Small changes, big effect',
        `Many teams wonder why they never save anything. It's usually one of these little things. None of them changes the answers, but every one of them changes the *beginning*.`,
        flip(
          'Breaks it=Everything has to be read again.',
          'Keeps it=The start stays the same, down to the last character.',
          note('At the top', 'Now: 9:02:17|Tools: in random order|Hello: Lind'),
          note('At the top', 'Rules: version 31|Tools: always sorted|Name and time: at the end'),
        ),
      ),
    ],
    [
      page(
        'Two things to keep in mind',
        `First, the bookmark doesn't stay forever. If nobody asks for a few minutes, it's removed. For a lively chat, that doesn't matter. For one that continues after lunch, it does.

Second, tidying up is expensive. If you delete something in the middle of the window, everything behind it is new. So clean up rarely and thoroughly, and not a little on every turn.`,
        cheat(
          'So that the cache helps',
          'Top: Whatever never changes|Bottom: Time, name, new message|Tools: Always the same ones, in the same order|Adding: Only at the end|Cleaning up: Rarely, and a lot at once|Check: The provider tells you how many tokens were kept',
        ),
      ),
    ],
  ),
  1052: lesson(
    [
      page(
        'Two pots on the stove',
        `Pasta and sauce both take ten minutes. If you cook them one after the other, dinner is ready in twenty. Nobody does that.

But many agents do. They ask for the order, wait, ask for the route, wait. The model could request both in one go. Then they run side by side, and there's one more advantage: a *whole turn* is saved, along with all the reading it would have cost.`,
        runs('In turn:think order think route reply|Together:think both reply - -'),
      ),
      page(
        'Look at the stairs',
        `In the trace, you can recognize it at once. If the tools form a staircase, each one is waiting for the one before. If they stand on top of each other, they run together. Combine this with another measure and see how far you get.`,
        sim(
          'spans',
          { turns: 5 },
          'Combine several measures and finish five turns in under 18 seconds.',
          'seconds<18 turns=5',
        ),
      ),
    ],
    [
      page(
        'What can go together?',
        `The test is simple: does the second call need something from the result of the first? If yes, it has to wait. If not, there's no reason to.`,
        links(
          'Order 42|Delivery for order 42|Refund rules|Name of the driver',
          'Right away|Needs a result first',
          '0>0|1>0|2>0|3>1',
          'Lookup|When it can start',
          [3],
        ),
      ),
      page(
        'What it saves',
        `If tools run side by side, only the longest one counts, and the others hide behind it. The more of them there are, the more you save.`,
        dial(
          'Tools at the same time, 2 seconds each',
          [1, 6, 3],
          (n) =>
            `With {} ${n === 1 ? 'tool' : 'tools'}, one after the other takes ${2 * n} seconds. Side by side, it stays at **2 seconds**${n > 4 ? ', if the service allows that many at once' : ''}.`,
          (n) => columns(`In turn:${2 * n}|Side by side:2`, 's'),
        ),
      ),
    ],
    [
      page(
        'Help the model to do it',
        `Whether a model asks for several things at once also depends on you. A sentence in the prompt helps: “If lookups don't depend on each other, request them together.” It helps even more to have tools that take a list.

*get_orders([41, 42, 43])* is better than three times *get_order*. One call, one turn, one answer.`,
        code(
          'get_order(41)\nget_order(42)\nget_order(43)\n\nget_orders([41, 42, 43])',
          [4],
          'Three calls become one',
        ),
      ),
    ],
  ),
  1053: lesson(
    [
      page(
        'You don’t need a surgeon for a bandage',
        `A scraped knee is treated by the nurse. Only if something is really broken does the surgeon come. If the surgeon did everything, it would be expensive, and the line would go around the block.

Large models are the surgeons. They're impressive, slow and expensive. Most requests that reach an agent are scraped knees: “Where's my parcel?” A small model does that just as well, in a third of the time.`,
        waffle('Small model is enough:72|Large model:23|A person:5'),
      ),
      page(
        'Who decides who’s next?',
        `There are two ways. Either a *sorter* looks at the request beforehand and assigns it. Or everything starts small, and if the small model isn't sure or its answer fails a check, the large one takes over. The second way is called a [[cascade]].`,
        python(
          `cases = 100
small, large = 0.4, 5.0  # cents per case
solved_by_small = 70  # try 30

# Everything starts with the small model.
cost = cases * small
# What it can't do goes to the large one as well.
cost += (cases - solved_by_small) * large

print("cascade:", round(cost), "cents")
print("only large:", round(cases * large), "cents")`,
          'The small model manages only `30` out of 100. Is it still worth it?',
          'solved_by_small = 70  # try 30 ~> solved_by_small = 30',
          'cascade: 390 cents',
        ),
      ),
    ],
    [
      page(
        'Where does it break even?',
        `If the small model fails, you pay for *both*, and the customer waits for both. So it's only worth it if it's right often enough. How often depends on the difference in price.`,
        dial(
          'Small model solves (%)',
          '0|10|40|*70|90',
          (n) => {
            const c = 0.4 + (1 - n / 100) * 5
            return `If the small one solves {}%, a case costs ${c.toFixed(1)} cents on average. That’s **${c < 5 ? Math.round(100 * (1 - c / 5)) + '% cheaper' : Math.round(100 * (c / 5 - 1)) + '% more expensive'}** than always using the large one.`
          },
          (n) => columns(`Small first:${(0.4 + (1 - n / 100) * 5).toFixed(1)}|Always large:5`, '¢'),
        ),
      ),
      page(
        'Within one run as well',
        `You can also divide up a single job. The large model makes the plan and writes the answer. In between, the small one reads and sorts. It's like a law firm: the partner signs, and the interns look things up.

One catch: the two don't share a bookmark. If you switch back and forth all the time, the cache helps less, because each model reads everything for itself.`,
        wire(
          'Request:0:0|Large, plans:1:0|Small, looks up:2:0|Large, answers:1:1',
          '0>1 A difficult case|1>2 Four simple jobs|2>3 Short results|3>0 Answer',
          [2],
        ),
      ),
    ],
    [
      page(
        'Prove that small is enough',
        `The small model is tempting because the savings show up on the bill right away. That it's a bit worse only shows up weeks later, in the complaints.

So test it with the same cases as the large one, and separately for each type of request. In the end, you don't get one answer for everything, but a list: *this* small, *that* large.`,
        cheat(
          'Small or large?',
          'Small: Sorting, looking up, filling in forms|Large: Planning, unclear wishes, long chains|Signal: Unsure, or the check fails? Then up one step|Watch out: Failed small attempts cost money and time as well|Proof: The same test for both, by type of request',
        ),
      ),
    ],
  ),
  1054: lesson(
    [
      page(
        '“What time is it?”',
        `You ask somebody for the time. They tell you the history of the clock, explain how it works, and in the end, it's ten past three.

Many tools answer like that. You ask about a delivery, and you get 200 fields: internal numbers, colors, empty lists. The agent reads all of it, on this turn and on *every* later one. What it needed was one line.`,
        compare(
          'As it comes=3,000 tokens, of which 40 matter',
          'As it should be=40 tokens',
          code(
            '{"id": 88127, "v": 3,\n "flags": [], "tz": null,\n "hub": {"code": "B4", …},\n "eta": "2026-05-04", …',
            [3],
          ),
          code('order 42: arrives May 4', [0]),
        ),
      ),
      page(
        'Cut it before it’s read',
        `The best place to cut is in the tool itself, before the result gets to the model. A short program picks out the fields that matter. Compare the lengths.`,
        js(
          `const reply = {
  id: 88127, version: 3, flags: [], hub: { code: 'B4', open: true },
  eta: 'May 4', state: 'in a van', history: ['made', 'packed', 'sent'],
}
const wanted = Object.keys(reply) // try ['eta', 'state']

// Only these fields reach the model.
const short = Object.fromEntries(wanted.map((k) => [k, reply[k]]))
const text = JSON.stringify(short)

console.log(text)
console.log('about', Math.round(text.length / 4), 'tokens')`,
          'Keep only what matters: `[’eta’, ’state’]`.',
          "Object.keys(reply) // try ['eta', 'state'] ~> ['eta', 'state']",
          'about 9 tokens',
        ),
      ),
    ],
    [
      page(
        'Cut off, but honestly',
        `If a search finds 400 hits, the first ten are enough. But the agent has to *know* that there are more. Otherwise, it will say “There are ten”.

A good short answer therefore says three things: here are the first ten, there are 390 more, and this is how you get to them.`,
        thread(
          'call: search_orders({"city": "Rome"})|result: 10 of 400 orders shown. Narrow it down by date or status, or ask for page 2.|call: search_orders({"city": "Rome", "status": "late"})|result: 3 orders: 42, 57, 81',
        ),
      ),
      page(
        'How much does a result really cost?',
        `A long result isn't paid for once. It stays in the window and is sent again with every turn that follows. The earlier it comes, the more expensive it gets.`,
        dial(
          'Turns that still follow',
          [0, 8, 4],
          (n) =>
            `A result with 3,000 tokens and {} more ${n === 1 ? 'turn' : 'turns'} is read **${n + 1} ${n ? 'times' : 'time'}**: ${(3000 * (n + 1)).toLocaleString('en-US')} tokens in total. With 500 tokens, it would be ${(500 * (n + 1)).toLocaleString('en-US')}.`,
          (n) => columns(`Long result:${3 * (n + 1)}|Short result:${0.5 * (n + 1)}`, 'k'),
        ),
      ),
    ],
    [
      page(
        'Not too short, either',
        `Take away too much, and the agent has to ask again. That's another turn, and it costs more than the few words you've saved. If it asks for the driver's name after nearly every delivery, the name belongs in the answer.

Look at the traces: what does the agent ask for right after this tool? That tells you what's missing. And which fields does it never use? Those can go.`,
        tiles(
          'Keep=Whatever it needs for the next step|Keep IDs=If it can look up more with them|Drop=Internal fields, empty lists, formatting|Drop, too=Whatever it can calculate or already knows',
        ),
      ),
    ],
  ),
  1055: lesson(
    [
      page(
        'The black box',
        `Every airplane carries a recorder. Usually, nobody looks at it. But if something happens, it's the only witness that remembers everything exactly.

With an agent, you need one for every run. A customer writes: “Your assistant promised me a refund yesterday.” Without a recording, you can only shrug. With one, you see within a minute what it read, what it called, and what it said.`,
        labels(
          'stack',
          'Run=8812, for Lind, May 3, 9:02|Versions=prompt 31, model of April, 6 tools|Steps=5 calls, 2 tools, with input and result|Outcome=Refund $20, receipt R-77|Costs=12 seconds, 9 cents',
        ),
      ),
      page(
        'Ask the recordings',
        `One recording explains one case. Thousands of them together show you what's going on. For that, they have to be stored in such a way that you can ask questions, and not just as long text.`,
        sql(
          `-- Which tool causes trouble?
SELECT tool, COUNT(*) AS calls
FROM spans
GROUP BY tool;`,
          'Count only the failed ones: add `WHERE ok = 0` before `GROUP BY`.',
          'FROM spans\\nGROUP BY tool; ~> FROM spans\\nWHERE ok = 0\\nGROUP BY tool;',
          'tool | calls\nscan | 3',
          'spans(tool, ok): scan, 0; scan, 0; scan, 1; scan, 0; order, 1; order, 1; refund, 1',
        ),
      ),
    ],
    [
      page(
        'One number for the whole trip',
        `A request travels through many hands: the agent, three tools, a helper, the payment service. Each writes its own log. If they don't share a number, you'll never put it all together again.

So every run gets an ID right at the start, and everyone passes it on. There's a common standard for this called [[opentelemetry]], so tools from different makers fit together.`,
        wire(
          'Agent:0:0|Helper:1:0|Scan tool:2:0|Payment:1:1|Trace 8812:2:1',
          '0>1 trace 8812|1>2 trace 8812|0>3 trace 8812|2>4 1.6 s, failed|3>4 0.4 s, fine',
          [4],
        ),
      ),
      page(
        'What to look at every morning',
        `You don't need forty charts. Five numbers are enough to see whether you can have your coffee in peace. What matters is that each of them has a border, and that somebody is told when it's crossed.`,
        walk(
          'Solved=Share of cases without a person. Falls slowly when something goes wrong.|Handed over=Rises quickly if a tool is down.|Steps per run=If there are suddenly more, the agent is going in circles.|Cost per solved case=Shows up on the bill a month later, and here at once.|p95 time=How the unluckiest customers are doing.',
        ),
      ),
    ],
    [
      page(
        'What must not be recorded',
        `A recording of everything also contains everything: addresses, health information, sometimes a password. And many people can look at logs.

Black out the sensitive parts *before* saving. Delete old recordings after a fixed time. And keep in mind that whoever reads the traces sees customer data. So the same rights apply here as in the database.`,
        versus(
          'Record: Which tool, how long, which version; IDs in place of names; Error messages',
          'Leave out: Passwords and keys; Card numbers; Anything older than your deadline',
        ),
      ),
    ],
  ),
  1056: lesson(
    [
      page(
        'The brief: a million a month',
        `“Our support agent works well for a hundred conversations a day. Next month, there'll be a million.” Quickly do the math out loud: that's about 33,000 a day, or 23 a minute on average. During the evening rush, it's more like five times that.

Five turns per conversation make about ten model calls per second at peak. Nothing breaks because of that. The bill, however, does.`,
        formula('1,000,000:a month|÷|43,200:minutes|=|23:per minute|×|5:evening rush|≈|115:per minute'),
      ),
      page(
        'First the bill, then the design',
        `At 16 cents per conversation, that's $160,000 a month. Somebody will have an opinion about that. So let's see which measures bring how much, and then decide on the order.`,
        sim(
          'spans',
          { turns: 5 },
          'Bring a conversation with five turns down to less than 4 cents.',
          'cents<4 turns=5',
        ),
      ),
    ],
    [
      page(
        'From everyone to a few',
        `Most conversations never need the expensive part. Imagine a row of sieves. At the top, there's everything, and at each stage, whatever is finished drops out. Only what's really difficult reaches the bottom.`,
        walk(
          'Everything=1,000 conversations arrive.|Help page=360 find their answer there. 640 are left.|Small model=430 more are solved. 210 are left.|Large model=150 more. 60 are left.|A person=Takes care of the 60 and has time for them.',
          (i) => {
            const open = [1000, 640, 210, 60, 0][i]
            return columns(`Finished:${1000 - open || 1}|Still open:${open || 1}`)
          },
        ),
      ),
      page(
        'Four stations and a way out',
        `At the front, a sorter with fixed rules. Behind it, a small and a large model. The tools give short answers, and everything writes into the same trace. If a part fails, there's always a simpler way: at worst, a form and a person.`,
        wire(
          'Customer:0:1|Sorter:0:0|Small model:1:0|Large model:1:1|Tools:2:0|Person:1:2',
          '0>1 Message|1>2 Easy|2>3 Unsure|4>2 Short results|4>3 Short results|3>5 Case with a suggestion|3>0 Answer with proof',
          [1],
        ),
      ),
    ],
    [
      page(
        '“The model provider is down”',
        `A popular last question. The answer has three stages. A second provider or a second model that you test *regularly* and not only in an emergency. If that doesn't work either, a simple version without a model: status of the order, help pages, a form. And in all of this, no conversation gets lost.

Finish with what you'd build first. Nobody builds all of this in a month. Say the order out loud, and why.`,
        cheat(
          'Support at scale',
          'Week 1: Traces, cost per solved case, borders for alarms|Week 2: Shorter tool results, keep the beginning|Week 3: Small model first, tested by type of request|Week 4: Second provider, and one emergency drill|Always: Payments with a key and a limit, however big it gets',
        ),
      ),
    ],
  ),
}
