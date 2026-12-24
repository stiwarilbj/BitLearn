import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  race,
  parts,
  sim,
  versus,
  branch,
  cheat,
  thread,
  wire,
  note,
  lines,
  waffle,
  balance,
  machine,
  loop,
  tiles,
  compare,
  story,
  lengths,
  labels,
  steps,
} from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  881: lesson(
    [
      page(
        'A music box and a musician',
        `A music box plays the same tune every time you open it. A street musician looks at the crowd and picks the next song. Most programs are music boxes, because every step is fixed before anything happens.

An [[agent]] is more like the musician. It has a goal, it looks at what's in front of it, and it decides what to do next. You write down the goal and the tools, and you leave the order of the steps open.`,
        versus(
          'Script: Steps are fixed; Same path every time; A surprise breaks it',
          'Agent: Goal is fixed; Path depends on what it sees; It can react to a surprise',
        ),
      ),
      page(
        'The loop inside every agent',
        `Look under the hood, and there isn't much to see. A program asks the model what to do, does it, shows the model what happened and asks again.

About twenty lines of code are enough for that. The rest of this course is about making those twenty lines safe, cheap and reliable.`,
        loop('Show|Decide|Act|Look'),
        walk(
          'Show=The program sends the goal and everything that has happened so far.|Decide=The model answers with a request for a tool, or with a final answer.|Act=The program runs the tool. The model itself never touches it.|Look=The result is added to the list, and the next round starts.',
        ),
      ),
    ],
    [
      page(
        'A whole agent in a few lines',
        `Here's the loop in full. A small function stands in for the language model, so you can see what it decides and why. Nobody has written down the route. It follows from what's already in \`seen\`.`,
        python(
          `def model(seen):  # stands in for a real language model
    if "order 42" not in seen:
        return "find_order"
    return "done" if "delivered" in seen else "live_scan"

tools = {"find_order": "order 42", "live_scan": "delivered"}
seen = ["Where is Lind's parcel?"]

for step in range(1, 6):
    choice = model(seen)
    print(step, choice)
    if choice == "done":
        break
    seen.append(tools[choice])  # now the model knows more`,
          'The customer gives the number right away: add `"order 42"` to `seen`.',
          `seen = ["Where is Lind's parcel?"] ~> seen = ["Where is Lind's parcel?", "order 42"]`,
          '1 live_scan',
        ),
      ),
      page(
        'Four words you’ll hear all the time',
        `People who build agents use a handful of words over and over. None of them is complicated once you've seen the loop run.

One of them is easy to get wrong. The model only *proposes* an action. Your program carries it out, and it may also say no.`,
        cheat(
          'The vocabulary of a loop',
          'Goal: What should be true at the end|Observation: What came back from the last step|Action: What the model wants to do next|State: Everything collected so far|Tool: A function the model may ask for',
        ),
      ),
    ],
    [
      page(
        'When a script is the better choice',
        `An agent is slower and more expensive than a script, and it can take a wrong turn. So the freedom has to be worth it.

If you can list the steps in advance, write them down as a script. An agent makes sense when the next step really depends on what the last one brought. Many good systems mix both: a fixed route, with one small loop at the spot where nobody knows what's coming.`,
        branch(
          'Do you know the steps?{yes~Write a script;no~Can a mistake be undone?{yes~Use an agent;no~Agent plus a person}}',
        ),
      ),
    ],
  ),
  882: lesson(
    [
      page(
        'Which Lind?',
        `Lind wants to know where a parcel is. The search finds two orders under that name. You could take the first one and hope. A good clerk would just ask.

For an agent, asking is an action like any other. It costs a few seconds of the customer's time, and it brings the one thing that no database can: what this person actually meant.`,
        thread(
          'user: Hi, this is Lind. Where is my parcel?|call: find_order({"name": "Lind"})|result: {"orders": [42, 57]}|model: I see two orders. Is it number 42 or 57?',
        ),
      ),
      page(
        'What does a question bring?',
        `Ask when the possible answers lead to different actions. If every answer ends in the same next step, the question is a waste of time.

So a good question has two sides. Its answer changes something, and the agent couldn't have found it out alone.`,
        choose('Which of the two orders?|What’s your favorite color?|Where do you live?', [
          '“{}” decides what gets scanned next. **Ask it.**',
          '“{}” doesn’t change anything the agent will do. **Leave it out.**',
          '“{}” is already in the order. **Look it up** and don’t bother the customer.',
        ]),
      ),
    ],
    [
      page(
        'Ask one question, not three',
        `Every message to a person is a round trip, and people don't answer as fast as databases. The agent may wait for a minute or for a day. That makes a question the slowest tool it has, by far.

Two consequences follow. Look up whatever can be looked up before you ask. And if two things are unclear, put them into one message.`,
        lengths(
          'Look it up:1|Ask the model again:4|Ask the customer:60',
          's',
          'Rough values for a chat. By email, the last bar would be hours long.',
        ),
      ),
      page(
        'Let the program find the gap',
        `You don't have to rely on the model to notice what's missing. The program can keep a list of what a job needs and compare. Then the question is almost written by itself, and it's one question instead of three.`,
        python(
          `needed = ["order", "address"]
known = {"name": "Lind"}

missing = [field for field in needed if field not in known]
if missing:
    # One message for everything that is missing
    print("Please send me your", " and your ".join(missing))
else:
    print("Nothing to ask, scan order", known["order"])`,
          'The address is in the database. Take `"address"` out of `needed`.',
          'needed = ["order", "address"] ~> needed = ["order"]',
          '/your order\\n?$/',
        ),
      ),
    ],
    [
      page(
        'Good questions, bad questions',
        `A question should be easy to answer. “Please provide additional information” leaves the customer guessing. “Is it order 42 from May or order 57 from June?” can be answered with one word.

Show what you've found, offer a choice, and say why you need it. That turns a delay into something that feels like help.`,
        compare(
          'Vague=“I need more details to process your request.”',
          'Clear=“I found two orders. Is it the lamp from May or the desk from June?”',
          thread('model: I need more details to process your request.|user: Which details??'),
          thread('model: The lamp from May, or the desk from June?|user: The desk'),
        ),
      ),
    ],
  ),
  883: lesson(
    [
      page(
        'Pushing a door that says pull',
        `You push a door. It doesn't open. You push again, a bit harder, and then once more. People do this, and so do agents.

If nothing has changed, the same action brings the same result. A language model doesn't get annoyed by that, though. Left alone, it can repeat a useless search a hundred times, and each one costs money.`,
        thread(
          'call: find_order({"name": "Lint"})|result: {"orders": []}|call: find_order({"name": "Lint"})|result: {"orders": []}|call: find_order({"name": "Lint"})',
        ),
      ),
      page(
        'What makes two steps the same?',
        `Your program can recognize a loop if it compares steps. The name of the tool isn't enough for that. An agent that searches five different names is working. One that searches the same name five times is stuck.`,
        parts(
          'row',
          'Tool=Which function was called. On its own, it says too little.|Arguments=What it was called with, in a tidy form so that “Lind” and “lind ” count as equal.|Result=What came back. If this has changed, it’s worth another look.',
        ),
        note('Last three steps', 'find_order, Lint: 3|new results: 0'),
      ),
    ],
    [
      page(
        'A detector in six lines',
        `This program keeps a note of every step it has seen. As soon as the same tool returns the same thing for the same input, it raises its hand. The check costs nothing, and it works with any model.`,
        js(
          `const steps = [
  ['search', 'Lint', 'nothing'],
  ['search', 'Lind', 'order 42'],
  ['search', 'Lint', 'nothing'],
]
const seen = new Set()

for (const [tool, input, result] of steps) {
  const print = tool + '|' + input + '|' + result
  // The same tool, input and result: nothing new
  console.log(input, seen.has(print) ? 'REPEATED' : 'new')
  seen.add(print)
}`,
          'The third search finds something this time: change its result to `’order 57’`.',
          "  ['search', 'Lint', 'nothing'],\\n] ~>   ['search', 'Lint', 'order 57'],\\n]",
          '/Lint new[^]*Lint new/',
        ),
      ),
      page(
        'Three ways out',
        `Noticing the loop is half of the job. The other half is getting out of it, and there are three doors.

Try the gentle one first. Tell the model what's going on: “You've searched for this twice. Do something else or say what's missing.” Often, that's enough. If it isn't, take the tool away for a while. And if nothing helps, end the run and pass the case on.`,
        steps('Tell the model|Take the tool away|End the run'),
      ),
    ],
    [
      page(
        'Sometimes, repeating is right',
        `A parcel that's in a van at noon may be at the door by two. Looking again after a while isn't a loop. It's waiting.

The difference is time. If the world can change on its own, plan a second look and let some time pass. If only the agent can change something, looking again is pointless until it does.`,
        tiles(
          'Waiting=Something out there moves on by itself, and you check back later.|Trying again=The last try failed by chance, like a dropped connection.|Going in circles=Nothing changes, and nobody notices.',
        ),
      ),
    ],
  ),
  884: lesson(
    [
      page(
        'Cooking without a recipe',
        `Someone who cooks without a recipe tastes, thinks, adds salt and tastes again. Nobody plans the pinch of salt in advance, because it depends on the last spoonful.

This pattern has a name: [[ReAct]], short for *reason and act*. Before each action, the model writes down a short thought. Then it acts, looks at the result, and thinks again.`,
        thread(
          'model: I need the order number before I can scan anything.|call: find_order({"name": "Lind"})|result: {"order": 42, "carrier": "north"}|model: It’s with the northern carrier, so I’ll ask their scanner.',
        ),
      ),
      page(
        'What the thought is good for',
        `The thought looks like chatter, but it does something. A model writes one word after another, and everything it has written becomes part of what it reads next. A sentence like “the number is still missing” steers the next step.`,
        flip(
          'Without a thought=The model jumps straight to a tool. If it picks the wrong one, nobody can tell what it was thinking.',
          'With a thought=It names what’s missing first. The next action fits more often, and you can follow the path later.',
          thread('user: Where is my parcel?|call: live_scan({"order": null})'),
          thread(
            'user: Where is my parcel?|model: I don’t have an order number yet.|call: find_order({"name": "Lind"})',
          ),
        ),
      ),
    ],
    [
      page(
        'One step at a time costs time',
        `ReAct has a price. The model is asked again after every single action, and each time it reads the whole story so far. With eight steps, that's eight calls to the model, one after the other.

For a case where every result changes the plan, that's money well spent. If the steps are always the same, it's a waste, and a fixed plan does better. You'll build both kinds in the unit on reasoning.`,
        lines('Words read in total:1 3 6 10 15 21 28 36', 'Steps', 'Read'),
      ),
      page(
        'Run it with your own rules',
        `Order 42 travels with one of two carriers, and the agent can't know which one until it has looked. Watch how the second step grows out of the first. Then change the world and leave the agent as it is.`,
        python(
          `orders = {"Lind": {"id": 42, "carrier": "north"}}
scanners = {"north": "delivered", "south": "in a van"}

name = "Lind"
print("Thought: I need the order first.")
order = orders[name]

# This step couldn't be planned: it depends on the last result.
print("Thought: it's with", order["carrier"], "so I'll ask them.")
print("Result:", scanners[order["carrier"]])`,
          'Send the parcel with the other carrier: change `"carrier": "north"` to `"south"`.',
          '"carrier": "north" ~> "carrier": "south"',
          'in a van',
        ),
      ),
    ],
    [
      page(
        'Can you trust the thought?',
        `It's tempting to read the thoughts as an honest report. They aren't always. A model can write down one reason and act on another, and it can sound very sure while it's wrong.

So use the thoughts to find mistakes, and use the actions and results as proof. If your log only had room for one of them, it should be the tool calls.`,
        balance('What it says', 'What it did', 2),
      ),
    ],
  ),
  885: lesson(
    [
      page(
        '“Your parcel has been delivered!”',
        `A friendly message, and it's wrong. The agent has read a record from last week, or it has simply written what usually comes at this point. Language models are good at sounding finished.

So don't ask whether the answer sounds right. Ask what proves it. For a parcel, that's a scan of *this* order that isn't older than a few minutes.`,
        compare(
          'A promise=“Good news! Your parcel has been delivered.”',
          'A receipt=Order 42, scanned at the door, one minute ago.',
          machine('How it usually goes', 'Model', 'Delivered!'),
          note('Scan', 'order: 42|minutes old: 1'),
        ),
      ),
      page(
        'Two tests for a piece of proof',
        `The end of a run needs a [[stopping condition]] that your program can check. For most jobs, it comes down to two questions: does the proof belong to this case, and is it fresh enough?`,
        python(
          `asked_for = 42
proof = {"order": 42, "minutes_old": 9000}
max_age = 60

same_order = proof["order"] == asked_for
fresh = proof["minutes_old"] <= max_age

# Both have to be true. A nice message isn't enough.
print("same order:", same_order)
print("fresh:", fresh)
print("close the case:", same_order and fresh)`,
          'Bring in a new scan: set `minutes_old` to `3`.',
          '"minutes_old": 9000 ~> "minutes_old": 3',
          'close the case: True',
        ),
      ),
    ],
    [
      page(
        'What counts as proof depends on the job',
        `“Done” has to be something you can look at. That's easy for some jobs and hard for others. If you can't think of a check, it's a sign that the goal isn't clear yet, and then no agent in the world will reach it.`,
        labels(
          'stack',
          'Send an email=The mail server has returned an ID for it.|Fix a bug=The test that failed before now passes.|Book a room=The calendar shows the booking under your name.|Answer a question=Each claim points to a source that says so.',
        ),
      ),
      page(
        'Stop early, stop late',
        `The bar can sit too low or too high. If a record from last week counts, the agent stops after one step and is sometimes wrong. If only a scan from this very second counts, it never stops.`,
        dial('Minutes that still count as fresh', '1|60|*1440|10080', (n) =>
          n === 1
            ? 'With {} minute, almost no scan is fresh enough. The agent keeps asking and **never gets done**.'
            : n === 60
              ? 'With {} minutes, one live scan is enough. **That fits a parcel.**'
              : n === 1440
                ? 'With {} minutes, a scan from yesterday counts. The parcel may have moved **since then**.'
                : 'With {} minutes, last week’s record passes. **Friendly, quick and often wrong.**',
        ),
      ),
    ],
    [
      page(
        'Four ways a run can end',
        `A finished run isn't always a success, and it doesn't have to be. What matters is that the agent says honestly which kind of ending it was. “I couldn't find out” is a good result. A made-up answer isn't.`,
        cheat(
          'How a run ends',
          'Proven: The check has passed. Say so, and show the proof|Blocked: Something is missing that only a person can add|Out of budget: Steps, time or money are used up|Not allowed: The next step needs a right the agent doesn’t have',
        ),
      ),
    ],
  ),
  886: lesson(
    [
      page(
        'The taxi meter',
        `You tell the driver: take me there, but not for more than thirty dollars. You don't have to know the way. You only have to know what you're willing to pay.

An agent needs a meter like that. Some cases can't be solved, and a model that tries to be helpful will keep on trying. The limit isn't a sign of distrust. It's what lets you go home while the agent is running.`,
        story(
          'Start=Budget: six steps.|Step 3=Two empty searches. Four, three left.|Step 6=The budget is used up.|End=It hands over what it has found.',
        ),
      ),
      page(
        'Where the limit belongs',
        `Writing “use at most six steps” into the prompt is a wish. The model can miscount or decide that this case is special. Counting is the job of the program that runs the loop.`,
        sim(
          'loop',
          { tools: 'find_order', limit: 4 },
          'The agent has no way to scan. Turn on `live_scan` and run it until it has proof.',
          'proof=1',
        ),
      ),
    ],
    [
      page(
        'Four meters, not one',
        `A limit on steps alone leaves gaps. One step can wait for ten minutes, and one step can read a whole book. So production systems usually watch several meters at once, and the first one to run out ends the run.`,
        tiles(
          'Steps=Stops an agent that goes in circles.|Time=Stops one that waits for a server forever.|Money=Stops a run that reads huge documents.|Actions=At most one refund, however many steps it takes.',
        ),
      ),
      page(
        'How big should it be?',
        `Look at the runs that went well and see how long they were. Set the limit a bit above the longest of those. If nine out of ten good runs need up to five steps, a limit of eight leaves some air, and a limit of eighty only makes failures expensive.`,
        dial('Steps allowed', [2, 20, 8, 3], (n) => {
          const done = Math.min(97, Math.round(100 * (1 - 0.62 ** n)))
          return `With {} steps, about **${done}%** of the cases get done in this example. A hopeless one costs **${n * 2} cents** before it stops.`
        }),
      ),
    ],
    [
      page(
        'Stopping without slamming the door',
        `When the budget runs out, don't just break off. The agent has learned something along the way, and the next person shouldn't have to start from zero.

Many teams give the model one last call without any tools. In it, the model writes down what's certain, what's still open and what it would try next. That's a handover, and it turns a failed run into a head start.`,
        note(
          'Handover for case 42',
          'Certain: order exists|Tried: two scans|Open: which carrier|Next: call the depot',
        ),
      ),
    ],
  ),
  887: lesson(
    [
      page(
        'Would you pay for this answer?',
        `You're about to buy a used bike. A test ride tells you a lot, and it's free. A lab report on the paint costs a hundred dollars and won't change your mind.

Agents face the same choice at every step. A lookup is worth its price if its result could change what happens next. If it can't, it's only expensive curiosity.`,
        balance('What it costs', 'What it changes', 1),
      ),
      page(
        'Compare before you spend',
        `Here's a way to compare steps: how often will the result change the decision, and how much does a wrong decision cost? Multiply the two, and you know the most you should pay for the look.`,
        dial(
          'Chance that a scan changes the answer, in percent',
          [0, 50, 10, 5],
          (n) =>
            `If the scan changes the answer in {}% of cases, and a wrong answer costs $4, looking is worth **${((n * 4) / 100).toFixed(2)} dollars**. A scan for 10 cents ${n * 4 >= 10 ? 'pays off' : 'doesn’t pay off'}.`,
        ),
      ),
    ],
    [
      page(
        'The order matters, too',
        `Cheap steps first sounds sensible, and it's often right. But a cheap step that needs something you don't have yet is money down the drain. An address search without an order number brings nothing, however little it costs.

So look at what each step *needs* before you look at its price. The question comes first, because everything else depends on its answer.`,
        steps('Get the number|Scan the parcel|Answer'),
      ),
      page(
        'Pay for the wrong thing',
        `Three scans of the same parcel cost six credits, and the first one had already answered the question. It's worth causing this once on purpose, because it's exactly what happens when nobody checks for proof after each step.`,
        sim(
          'dispatch',
          { index: 64 },
          'Scan a known order three times, although the first scan was enough. Spend exactly six credits.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'Rules of thumb for the next step',
        `Nobody calculates this for every call. A few habits get you most of the way, and you can write them into the description of the tools: what they cost, what they need, and when it's not worth it.`,
        cheat(
          'Before each call',
          'Does it change anything? If every result leads to the same step, skip it|Is it already known? Read what’s there first|What does it need? Get that first|What if it fails? Keep enough budget for a plan B',
        ),
      ),
    ],
  ),
  888: lesson(
    [
      page(
        'The question in the room',
        `“Design an agent that tells customers where their parcel is.” That's how an interview on agents may start. It sounds small, and that's the trap. A strong answer doesn't begin with a model. It begins with what “done” means.

Say it out loud: *a customer gets a status that's backed by a scan of their own order, no more than an hour old, or an honest handover to a person.* Now everybody knows what you're building.`,
        note(
          'Say this first',
          'Proof: scan of this order|Age: under 60 minutes|Else: a person takes over',
        ),
      ),
      page(
        'Draw three boxes',
        `Now split the job. One part decides, one part acts, and one part checks. Go through the picture and say what each part may do, and above all what it may not.`,
        wire(
          'Customer:0:0|Model:1:0|Your program:1:1|Order database:0:1|Scanner:2:1',
          '0>1 Asks|1>2 Proposes a step|2>3 Looks up the order|2>4 Scans the parcel|2>1 Returns the result',
          [2],
        ),
        walk(
          'Decide=The model picks the next step. It can’t touch a database.|Act=The program checks the request, counts the steps and calls the tool.|Check=Ordinary code looks at order number and age. Only then does the case close.',
        ),
      ),
    ],
    [
      page(
        '“And if the scanner is down?”',
        `Sooner or later, the interviewer breaks something. That's not meanness. They want to see whether your design has an answer or only a happy path.

Go through the ways it can fail and say what the customer sees in each case. Nobody expects a perfect system. They expect that you've thought about the bad day.`,
        tiles(
          'No order found=Ask once for the number, then hand over.|Two orders found=Offer a choice between them.|Scanner is down=Say what’s known and when you’ll look again.|Budget used up=Pass on everything found so far.',
        ),
      ),
      page(
        'How long would a person need?',
        `“Is it worth it?” is a fair question as well. Have a few numbers ready, even rough ones, and say that they're rough. What matters is that you compare the agent with what happens today.`,
        race(
          'Agent, clear case:8|Agent, one question:70|Person, short queue:420',
          's',
          'Made-up but plausible numbers. The long bar is mostly waiting.',
        ),
      ),
    ],
    [
      page(
        'What a strong answer sounds like',
        `Listen to the difference. Both people know what an agent is. Only one of them could run it. The squares stand for a hundred cases in an invented test.

You'll find this case in the interview room, with all the follow-up questions.`,
        compare(
          'Weak=“I’d take a strong model, give it all the tools and tell it to be careful.”',
          'Strong=“A case is closed by a fresh scan, checked in code. Six steps at most, and a clean handover after that.”',
          waffle('Solved:62|Wrong but confident:23|Stuck:15'),
          waffle('Solved:78|Handed over:21|Wrong:1'),
        ),
      ),
    ],
  ),
}
