import { hands, lab, sim, type Page } from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  881: [
    hands(
      'Look at the answer, then decide',
      'A fixed program always does the same thing. An agent looks at what came back, notices that it’s too old and does something about it.',
      python(
        `agent = False  # try True
tools = {"old record": lambda: "in the warehouse since Monday",
         "live scan": lambda: "delivered at 9:41"}

def answer():
    seen = tools["old record"]()
    print("saw:", seen)
    # A fixed program stops here. An agent thinks about what it saw.
    if agent and "since" in seen:
        print("that's old, so I look again")
        seen = tools["live scan"]()
        print("saw:", seen)
    return "Your parcel: " + seen

print(answer())`,
        'Turn the fixed program into an agent: `agent = True`.',
        'agent = False ~> agent = True',
        'Your parcel: delivered',
      ),
    ),
    hands(
      'A robot that lives by rules',
      'This robot has three rules and checks them from the top at every step. It has no plan. Still, it copes when you put boxes in its way. Only one number is wrong: it notices its empty battery too late.',
      sim(
        'robot',
        { low: 4 },
        'Get all four parcels to the door without running out of power.',
        'done=1',
      ),
    ),
  ],
  882: [
    hands(
      'Which of the two?',
      'Two orders have the same name on them. Guessing would be right half of the time. Asking is right every time.',
      python(
        `number = None  # try 42
orders = [
    {"id": 42, "name": "Lind", "state": "delivered"},
    {"id": 57, "name": "Lind", "state": "on its way"},
]

def next_step(name, number):
    hits = [o for o in orders if o["name"] == name
            and number in (None, o["id"])]
    if not hits:
        return "say: I can't find that order"
    if len(hits) == 1:
        order = hits[0]
        return "say: order " + str(order["id"]) + " is " + order["state"]
    # Don't guess between two. A question costs less than a mistake.
    return "ask: I see " + str(len(hits)) + " orders, which number?"

print(next_step("Lind", number))`,
        'The customer answers: `number = 42`.',
        'number = None ~> number = 42',
        'say: order 42',
      ),
    ),
    hands(
      'Two orders, one name',
      'The customer only gave a name, and there are two orders for it. The agent can look and scan, but there’s one thing it can’t do yet. Find out what it’s missing.',
      sim(
        'loop',
        { tools: 'find_order live_scan', limit: 6, hits: 2 },
        'Let the run end with proof of the right order.',
        'proof=1',
      ),
    ),
  ],
  883: [
    hands(
      'Again and again and again',
      'The agent makes the same call and gets the same answer. Nothing new can come of that. Counting repeats is enough to notice it.',
      python(
        `stop_at = None  # the same thing this many times, try 2

def lookup(number):
    return "number missing"

seen, step = {}, 0
while step < 8:
    step += 1
    result = lookup(None)
    key = ("lookup", None, result)  # same call, same answer
    seen[key] = seen.get(key, 0) + 1
    print(step, "lookup ->", result)
    if stop_at and seen[key] >= stop_at:
        print("nothing new, so I ask the customer")
        break

print("steps:", step)`,
        'Stop at the second time: `stop_at = 2`.',
        'stop_at = None ~> stop_at = 2',
        'steps: 2',
      ),
    ),
    hands(
      'Take away its memory',
      'The agent only knows what’s written in its messages. Let it run, then hide a result and let it take another step. It’ll do the same thing again, because to it, that never happened.',
      sim(
        'loop',
        { tools: 'find_order live_scan', limit: 8 },
        'Hide a result and watch the agent repeat a step.',
        'repeats>=1',
      ),
    ),
  ],
  884: [
    hands(
      'Think, act, look',
      'The agent doesn’t know which shipping company it is until it has found the order. So it only ever plans the next step.',
      python(
        `orders = {42: "north"}  # who delivers it? try "south"
tools = {
    "find_order": lambda n: {"company": orders[n]},
    "scan_north": lambda n: {"state": "delivered"},
    "scan_south": lambda n: {"state": "in a van"},
}

def choose(facts):  # in a real agent, the model does this
    if "state" in facts:
        return None  # nothing left to do
    if "company" in facts:
        return "scan_" + facts["company"]
    return "find_order"

facts = {}
while choose(facts):
    tool = choose(facts)
    facts.update(tools[tool](42))  # look at what came back
    print("do:", tool, " know:", facts)
print("answer:", facts["state"])`,
        'Ship it with another company: `"south"`.',
        'orders = {42: "north"} ~> orders = {42: "south"}',
        'answer: in a van',
      ),
    ),
    hands(
      'Two steps that belong together',
      'First find out the number, then look it up. The second step only works because of the first one.',
      lab('Solve a case without a number, in two calls.'),
    ),
  ],
  885: [
    hands(
      'It sounds good, but is it true?',
      'The message is friendly and confident. The only proof is a week old. Close the case by the proof, and not by the tone.',
      python(
        `scan = {"order": 42, "age": 168}  # hours, try 1
message = "Great news, your parcel has been delivered!"

def proven(scan, order):
    checks = {
        "it's the right order": scan["order"] == order,
        "it's new enough": scan["age"] <= 2,
    }
    for name, ok in checks.items():
        print("ok" if ok else "NO", "-", name)
    return all(checks.values())

print("message:", message)
# However sure that sounds, it isn't proof.
print("case closed" if proven(scan, 42) else "still open, look again")`,
        'Bring in a scan that’s one hour old.',
        '"age": 168} ~> "age": 1}',
        'case closed',
      ),
    ),
    hands(
      'Stop when it’s proven',
      'You may use up to four calls. But as soon as you know for sure, every further call is wasted.',
      lab('Allow four calls and still need only one.'),
    ),
  ],
  886: [
    hands(
      'Someone has to say stop',
      'The model would go on forever. So the program around it does the counting, and it stops at a fixed number.',
      python(
        `budget = 20  # calls, try 4
calls = []

def lookup():
    calls.append("lookup")
    return "number missing"

# The program counts, not the model.
while True:
    if len(calls) >= budget:
        result = "stopped, I still need the order number"
        break
    if lookup() == "found":
        result = "done"
        break

print(result)
print("calls:", len(calls), "- cost:", len(calls) * 2, "cents")`,
        'Allow only `4` calls.',
        'budget = 20 ~> budget = 4',
        'calls: 4',
      ),
    ),
    hands(
      'An end that you can plan with',
      'Not every case can be solved. But every case has to come to an end, and you decide when.',
      lab('Without a number or a question, stop after two empty calls.'),
    ),
  ],
  887: [
    hands(
      'What does it bring me?',
      'Every step costs something. The address lookup is cheap, but without the number, it doesn’t help. Then there’s nothing left for the scan.',
      js(
        `const plan = ['address', 'ask', 'scan'] // try ['ask', 'scan']
const price = { address: 1, ask: 2, scan: 2 }
let credits = 4
let number = null
let place = null

for (const step of plan) {
  if (price[step] > credits) {
    console.log(step, 'costs', price[step], 'but there is only', credits)
    break
  }
  credits -= price[step]
  if (step === 'ask') number = 42
  // Without the number, these two cost money and bring nothing.
  if (step === 'scan' && number) place = 'at your door'
  const useful = step === 'ask' || number
  console.log(step, useful ? 'helped' : 'brought nothing')
}
console.log(place ? 'We know where it is: ' + place : 'Still open')`,
        "Leave out the useless step: `['ask', 'scan']`.",
        "plan = ['address', 'ask', 'scan'] ~> plan = ['ask', 'scan']",
        'We know where it is',
      ),
    ),
    hands(
      'Four credits, no detours',
      'The number is missing again. A question and a scan cost two credits each, so nothing may go wrong.',
      lab('Allow five calls and solve it for four credits at most.'),
    ),
  ],
  888: [
    hands(
      'Three small jobs instead of one big one',
      'One part decides where a case goes, one does the work, and one checks the result. Each of them is easy to understand and to test.',
      python(
        `max_age = 48  # hours, try 2
cases = [("Ann", 42), ("Ben", None), ("Cy", 57)]
scans = {42: ("delivered", 1), 57: ("in a van", 30)}

for who, number in cases:
    # 1. Where does it go?
    if not number:
        print(who, "-> ask for the number")
        continue
    # 2. Do the work.
    state, age = scans[number]
    # 3. Is the result good enough?
    if age > max_age:
        print(who, "-> to a person, the scan is", age, "hours old")
    else:
        print(who, "->", state)`,
        'Make the check stricter: `max_age = 2`.',
        'max_age = 48 ~> max_age = 2',
        'Cy -> to a person',
      ),
    ),
    hands(
      'Cheap and still certain',
      'Six calls are allowed. A good agent asks for what’s missing, proves it and leaves the rest unused.',
      lab('Without a number, allow all six calls and solve it for four credits at most.'),
    ),
  ],
} as Record<number, [Page, Page]>
