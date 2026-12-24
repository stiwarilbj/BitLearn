import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  sim,
  branch,
  cheat,
  thread,
  links,
  strip,
  note,
  runs,
  table,
  cloud,
  lines,
  columns,
  waffle,
  balance,
  loop,
  tiles,
  compare,
  story,
  lengths,
  labels,
} from '../../read/model.ts'
import { python, js, sql } from '../../run/model.ts'

export default {
  937: lesson(
    [
      page(
        'The plumber who talks well',
        `One plumber explains to you in detail what they've done. The faucet is still dripping. Another one mumbles something and leaves, and the faucet is dry. Whom do you call next time?

With agents, the friendly report is easily mistaken for the result. “I've changed your address!” Whether that's true is something you can only see in the database. So check the faucet and not the talk.`,
        compare(
          'What it says=“All done! Your new address is saved.”',
          'What’s there=Address: still the old one.',
          thread('model: All done! Your new address is saved.'),
          note('Database', 'Customer: Lind|Address: 12 Old Road|Changed: never'),
        ),
      ),
      page(
        'Look at the world afterward',
        `A good test for an agent has three parts: a starting state, a task, and the state you want at the end. How it got there matters less. This query compares what the agent claims with what's really in the database.`,
        sql(
          `-- Which runs only claim that it worked?
SELECT run, said, saved
FROM runs
WHERE said = 'done';`,
          'Show only the runs that aren’t true: add `AND saved = ’no’`.',
          "WHERE said = 'done'; ~> WHERE said = 'done' AND saved = 'no';",
          'run | said | saved\n2 | done | no',
          'runs(run, said, saved): 1, done, yes; 2, done, no; 3, unsure, no; 4, done, yes',
        ),
      ),
    ],
    [
      page(
        'Three kinds of graders',
        `Not everything can be found in a database. Was the tone friendly? Is the summary fair? For each question, there's a grader that fits, and they differ a lot in price and reliability.`,
        labels(
          'stack',
          'Code=Is the refund in the ledger? Fast, cheap, and always the same answer.|A model=Does the reply answer the question? Cheap, but it needs clear rules and has to be checked now and then.|A person=Would you send this to a customer? Slow and expensive, and the measure for the other two.',
        ),
      ),
      page(
        'A grader needs grading, too',
        `If a model grades the answers, you've got two models that could be wrong. So have a person look at fifty of them as well. If the two agree in most cases, you can trust the model with the rest. If they don't, the rules are usually too vague.

“Is the answer good?” is too vague. “Does it name the right amount and the deadline?” works.`,
        dial('Percent of cases in which it agrees with a person', '55|*75|92', (n) =>
          n === 55
            ? '{}% of the cases: a coin would do nearly as well. **Write clearer rules.**'
            : n === 75
              ? '{}% of the cases: look at the ones where they differ. **The rule is missing something.**'
              : '{}% of the cases: about as often as two people agree. **Good enough for the daily test.**',
        ),
      ),
    ],
    [
      page(
        'Grade the path as well?',
        `Two agents have solved the same case. One needed four steps, and the other one needed thirty, with two wrong turns. Both have the right result.

Count the result first. Then look at the path separately: how long, how expensive, and did it touch anything that was off-limits? But don't demand one particular order of steps. Good agents often find a way that nobody had thought of.`,
        tiles(
          'Result=Right or wrong. Comes first.|Effort=Steps, seconds, cents.|Borders=Has it used something it shouldn’t have?|Not graded=The exact order of the steps.',
        ),
      ),
    ],
  ),
  938: lesson(
    [
      page(
        'Fishing with two nets',
        `One net has large holes. Everything in it is a big fish, but most have slipped through. The other one has tiny holes. You get all the fish, along with a lot of seaweed.

[[Precision]] asks: how much of the catch is fish? [[Recall]] asks: how much of all the fish did you catch? An agent that closes support tickets has the same two numbers. How many of the closed ones were right, and how many of the easy ones did it find?`,
        compare(
          'Large holes=Precision 100%, recall 20%',
          'Tiny holes=Precision 60%, recall 100%',
          waffle('Fish:2|Slipped away:8'),
          waffle('Fish:10|Seaweed:7'),
        ),
      ),
      page(
        'Turn the net',
        `Between the two, there's a control: how sure does the agent have to be before it acts by itself? Move it all the way up and watch what you gain and what you lose.`,
        sim(
          'evaluator',
          { index: 71 },
          'Set the bar so high that no closed ticket is wrong. Then see how many are left.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'Which mistake costs more?',
        `There's no best setting for everyone. It depends on which of the two mistakes hurts more. A spam filter that swallows an important letter is worse than one that lets an ad through. With a smoke detector, it's the other way around.`,
        tiles(
          'Spam filter=A lost letter hurts more. High precision, even if some ads get through.|Smoke detector=A missed fire hurts more. High recall, even if it reacts to toast.|Refunds=A wrong payment is expensive, an open case only takes time. Precision first.',
        ),
      ),
      page(
        'One number can hide a lot',
        `“95% correct!” Sounds good. But if 95 out of 100 requests are harmless, an agent that calls everything harmless gets 95% as well, and finds none of the five bad ones.

So always ask what the share would be if somebody simply always said the same. And look at the rare cases separately.`,
        python(
          `requests = ["fine"] * 95 + ["fraud"] * 5

def lazy_agent(request):
    return "fine"  # never looks at anything

answers = [lazy_agent(r) for r in requests]
correct = sum(a == r for a, r in zip(answers, requests))
caught = sum(a == r == "fraud" for a, r in zip(answers, requests))
print("correct:", correct, "%")
print("fraud caught:", caught, "of 5")`,
          'Let the agent really look: return `request` in place of `"fine"`.',
          'return "fine"  # never looks at anything ~> return request',
          'fraud caught: 5 of 5',
        ),
      ),
    ],
    [
      page(
        'The two words, once and for all',
        `Many people mix them up for years. It helps to always read them from the same side: precision looks at what the agent *did*, and recall looks at what there was *to do*.`,
        cheat(
          'Precision and recall',
          'Precision: Of everything it did, how much was right?|Recall: Of everything it should have done, how much did it do?|Bar up: Precision usually rises, recall falls|Bar down: The other way around|Always say both: One alone can be made perfect without any effort',
        ),
      ),
    ],
  ),
  939: lesson(
    [
      page(
        'Not even for regulars',
        `The bartender has known you for years and knows you're grown up. Still, at the entrance to the club, there's someone who wants to see an ID from everybody. No discussion, no exceptions.

Some decisions shouldn't depend on how *sure* somebody is. If a customer threatens to sue, a person takes over, even if the agent is 99% certain it knows the answer. That's not a question of ability. It's a rule.`,
        strip('Message|Gate|Agent|Bar|Answer', [1], '|rule: always|suggests|sure enough?|goes out'),
      ),
      page(
        'The gate stands in front',
        `The gate comes *before* the model, and it's written in ordinary code. If it only came afterward, the agent might already have written something it shouldn't have. And it doesn't ask the model for its opinion.`,
        js(
          `const never = ['lawyer', 'injury', 'press']
const gateIsOn = false // try true

function route(text, sure) {
  // The gate doesn't care how sure the model is.
  const stop = never.some((word) => text.includes(word))
  if (gateIsOn && stop) return 'person'
  return sure > 0.9 ? 'agent' : 'person'
}
console.log(route('Where is my parcel?', 0.95))
console.log(route('My lawyer will call you', 0.97))`,
          'Switch on the gate: set `gateIsOn` to `true`.',
          'gateIsOn = false // try true ~> gateIsOn = true',
          'agent\nperson',
        ),
      ),
    ],
    [
      page(
        'What belongs on the list',
        `If everything is on the list, you don't need an agent. If nothing is, you'll read about it in the newspaper. Take the cases where even a *correct* automatic answer would be wrong, because people expect a person.`,
        tiles(
          'Law=Lawsuits, complaints to an authority|Safety=Injuries, dangerous products|Hardship=Illness, death, threats of self-harm|Exceptions=Amounts and promises outside the rules',
        ),
      ),
      page(
        'Words aren’t enough',
        `“I burned my hand on your kettle” doesn't contain any word from the list. A gate that only looks for words misses it. A second small model that only recognizes topics helps here.

It's allowed to be overcautious. If it stops a harmless case, a person reads one message too many. If it misses one, it can get expensive. This gate wants *recall*.`,
        flip(
          'Words only=“Burned my hand” gets through. The word injury isn’t in there.',
          'Words and topics=Recognized as an injury. A person takes over.',
        ),
      ),
    ],
    [
      page(
        'Test the gate by itself',
        `The gate is a separate component, so it gets its own test, with sentences that *have to* stop and sentences that mustn't. If somebody changes the prompt of the agent, the result of this test doesn't move. That's exactly the advantage.`,
        table(
          'Message, Gate/My lawyer will call you, stop/Your kettle burned me, stop/Where’s my parcel?, go/I love this kettle, go',
        ),
      ),
    ],
  ),
  940: lesson(
    [
      page(
        'Learned in summer, driving in winter',
        `Somebody gets their license in July. In December, it snows. They haven't forgotten anything, but the road is a different one.

Your agent was tested with questions from spring. In the fall, there's a new product, a new law and a new kind of complaint. The model is still the same, and the numbers in your test are still excellent. Only the customers have changed. This is called [[distribution shift]].`,
        lines('In the test:94 94 95 94 94 94|In real life:93 92 90 84 78 71', 'Months', 'Percent'),
      ),
      page(
        'Old test, new questions',
        `The dots are requests. Those in your test are close together, and those of the last few weeks are somewhere else. An agent may be good in the first area and helpless in the second one.`,
        cloud(
          '2 7 a|2.6 6.2 a|3 7.4 a|3.4 6.6 a|2.2 5.8 a|7 3 b|7.6 2.4 b|8 3.6 b|6.8 2 b|8.4 2.8 b|7.4 4 b',
          [],
          'Topic',
          'Length',
        ),
        choose('Questions from the test|Questions from this week', [
          '{}: about **delivery times**, short and friendly. 94% right.',
          '{}: about **the new battery**, long and angry. Only 71% right.',
        ]),
      ),
    ],
    [
      page(
        'How you notice it',
        `Nobody sends you a message when the world changes. You have to look yourself, and it's better to look at the *questions* than to wait for bad answers. New words, longer texts, another language: these are the first signs.`,
        js(
          `const spring = ['parcel', 'refund', 'parcel', 'login', 'parcel']
const autumn = ['battery', 'parcel', 'battery', 'recall', 'login']
const thisMonth = spring // try autumn

const known = new Set(spring)
const fresh = thisMonth.filter((topic) => !known.has(topic))
const share = Math.round((100 * fresh.length) / thisMonth.length)

console.log('new topics:', share + '%', fresh.join(', '))
if (share > 20) console.log('ALARM: the test is out of date')`,
          'Compare with the fall: set `thisMonth` to `autumn`.',
          'thisMonth = spring // try autumn ~> thisMonth = autumn',
          'ALARM',
        ),
      ),
      page(
        'A test that grows',
        `A list of test cases isn't a monument. Every week, take twenty real conversations, have a person say what the right answer would have been, and add them. The oldest ones that no longer occur are dropped.

Above all, every mistake that happened in real life goes on the list. That way, it can't happen a second time without anyone noticing.`,
        loop('Real conversations|A person checks 20|New test cases|Test before each release'),
      ),
    ],
    [
      page(
        'What to do when it shifts',
        `If the numbers drop, the first reflex is to change the prompt. Better to make it smaller first. The agent hands the new topics to people until it has learned them, and it goes on with the rest.

Nobody notices a thing, except that some answers take a little longer. That's a good trade against wrong ones.`,
        branch(
          'New topic?{no~Go on as usual;yes~Do we have the facts for it?{no~Hand over to people;yes~20 test cases passed?{no~Keep handing over;yes~Switch it on}}}',
        ),
      ),
    ],
  ),
  941: lesson(
    [
      page(
        'The easy ones first',
        `A new doctor in a practice doesn't start with the most complicated patient. They take the colds and send the rest to the experienced colleague. After a few months, they take on more.

An agent may do the same. It doesn't have to handle *everything* to be useful. If it closes half of the cases without a mistake, and passes on the other half quickly, half of the work is gone.`,
        waffle('Agent, correct:52|Passed on:47|Agent, wrong:1'),
      ),
      page(
        'Where to put the bar',
        `The agent gives each answer a number for how sure it is. Above the bar, it answers by itself. Below it, a person does. If you put the bar higher, it does less and makes fewer mistakes.`,
        dial(
          'Has to be this sure (%)',
          '50|*70|85|95',
          (n) => {
            const r = { 50: [88, 9], 70: [71, 4], 85: [52, 1], 95: [23, 0] }[n]!
            return `With a bar at {}, the agent handles **${r[0]} of 100** cases, and **${r[1]}** of those are wrong.`
          },
          (n) => {
            const r = { 50: [88, 9], 70: [71, 4], 85: [52, 1], 95: [23, 0] }[n]!
            return waffle(
              [`Right:${r[0] - r[1]}`, r[1] ? `Wrong:${r[1]}` : '', `Passed on:${100 - r[0]}`]
                .filter(Boolean)
                .join('|'),
            )
          },
        ),
      ),
    ],
    [
      page(
        'Sure isn’t the same as right',
        `The bar only works if the number is worth something. When an agent says “90% sure”, it should be right in about nine out of ten cases. This is called [[calibration]]. Many models are too confident.

You can check it: sort old cases by how sure it was, and count how many were right in each group.`,
        python(
          `# (how sure, was it right?)
cases = [(90, True), (90, True), (90, False), (90, False),
         (60, True), (60, True), (60, False),
         (99, True), (99, True), (99, True)]
said = 60  # try 90

group = [right for sure, right in cases if sure == said]
real = round(100 * sum(group) / len(group))
print("says", said, "% and is right in", real, "%")
print("too confident" if real < said - 10 else "can be trusted")`,
          'Look at the cases with 90: set `said` to `90`.',
          'said = 60  # try 90 ~> said = 90',
          'too confident',
        ),
      ),
      page(
        'Passing on is a skill',
        `“I can't help with that” isn't passing on. The person gets the case with everything the agent already knows: who, what, which order, and a suggestion. Then they need one minute and not ten.

That way, even the cases it *can't* solve get faster. Many teams forget to count this, although it's often the larger part of the benefit.`,
        compare(
          'Dropped=“Please contact our support.” The person starts from the beginning.',
          'Passed on=“Lind, order 42, wants two refunds. The second one needs your yes.”',
        ),
      ),
    ],
    [
      page(
        'More freedom, step by step',
        `The bar isn't fixed forever. Start with a high one. If there are no mistakes for four weeks, lower it a little, and only for topics where things have gone well. If something goes wrong, raise it again at once.

Down fast, up slowly. The same rule applies to a new driver, and for the same reason.`,
        columns(
          'Week 1:10|Week 4:25|Week 8:40|Week 9:20|Week 14:45',
          '%',
          'Share the agent handles alone. In week 9, something went wrong.',
        ),
      ),
    ],
  ),
  942: lesson(
    [
      page(
        'One hit isn’t a hit rate',
        `Your friend throws a ball at a basket from the other end of the hall. Goes in! Are they a great player? You ask them to do it again. And again.

If an agent solves a task once, you only know that it *can*. A customer wants to know something else: does it work *every time*? The answer is found only by letting it try the same thing several times.`,
        strip('hit|miss|hit|hit|miss|hit|hit|miss', [0, 2, 3, 5, 6], 'try 1|2|3|4|5|6|7|8'),
      ),
      page(
        'All eight in a row',
        `Researchers measure this with a number called [[pass^k]]: how likely is it that *all* k tries succeed? It drops surprisingly fast. In a well-known test with customer service tasks from 2024, a strong model solved about 60% of the tasks in one try, and only about 25% eight times in a row.`,
        dial(
          'Tries in a row',
          [1, 8, 1],
          (n) =>
            `If one try works in 90% of the cases, then {} in a row work in **${Math.round(100 * 0.9 ** n)}%**, provided that all tasks are equally hard.`,
          (n) =>
            columns(
              `90% agent:${Math.round(100 * 0.9 ** n)}|99% agent:${Math.round(100 * 0.99 ** n)}`,
              '%',
            ),
        ),
      ),
    ],
    [
      page(
        'Easy tasks, hard tasks',
        `In real life, tasks aren't equally hard. Some always work, and others never do. For the average, it makes no difference. For the customer, it does: whoever has a hard case will be disappointed *every time*.

So don't only look at the average. Look at which tasks go wrong again and again. They're the ones that tell you what's missing.`,
        compare(
          'Same average, all shaky=Every customer has bad luck now and then.',
          'Same average, two groups=Half of them are always happy, and the others never are.',
          strip('yes|no|yes|no|yes|no'),
          strip('yes|yes|yes|no|no|no', [3, 4, 5]),
        ),
      ),
      page(
        'Luck or progress?',
        `The old version solved 14 out of 20, and the new one solved 15. Progress! Or luck? If you run the same test again, it may well be the other way around. With so few tasks, the numbers simply jump that much.`,
        python(
          `import random
random.seed(4)
tasks = 20  # try 2000

def test(success_rate):
    wins = sum(random.random() < success_rate for t in range(tasks))
    return round(100 * wins / tasks)

# Both versions are EQUALLY good. Every difference is luck.
gaps = [abs(test(0.7) - test(0.7)) for run in range(200)]
print("largest difference by luck:", max(gaps), "points")`,
          'Test with `2000` tasks. How much luck is left?',
          'tasks = 20  # try 2000 ~> tasks = 2000',
          '/^largest difference by luck: [3-6] points$/',
        ),
      ),
    ],
    [
      page(
        'How many are enough?',
        `As a rule of thumb: to see a difference of 20 points, about a hundred tasks are enough. For 5 points, it takes well over a thousand. If you halve the difference you want to see, you need four times as many tasks.

If you can't afford that, there's a trick. Give both versions *the same* tasks and compare them one by one. Then the hard ones are equally hard for both, and that takes a lot of luck out of the result.`,
        lengths(
          '20 points:80|10 points:300|5 points:1250|2 points:8000',
          'tasks',
          'Tasks per version, from about 70% success',
        ),
      ),
    ],
  ),
  943: lesson(
    [
      page(
        'It worked last week',
        `Last week, your soup was delicious. Today, it tastes odd. You've changed the broth, the pot and the salt. What was it?

If you'd changed only one of them, you'd know. An agent has even more ingredients: the prompt, the model, the tools, the documents, the settings. When it suddenly gets worse after a release, that's called a [[regression]], and the search for the reason begins.`,
        labels(
          'row',
          'Prompt=version 31|Model=new since Monday|Tools=2 changed|Files=updated daily|Settings=same as before',
        ),
      ),
      page(
        'Change one thing at a time',
        `Take a case that went well before and doesn't now. Play it again with the old setup, and then swap in the new parts one by one. As soon as it breaks, you've found the culprit.`,
        python(
          `def solves(prompt, model, tools):
    # The new tool list and the old prompt don't go together.
    return not (tools == "new" and prompt == "old")

setup = {"prompt": "old", "model": "old", "tools": "old"}
print("everything old:", solves(**setup))

for part in ["model"]:  # try ["model", "tools"]
    setup[part] = "new"
    print("with new", part + ":", solves(**setup))`,
          'Swap in the tools as well: `["model", "tools"]`.',
          'for part in ["model"]:  # try ["model", "tools"] ~> for part in ["model", "tools"]:',
          'with new tools: False',
        ),
      ),
    ],
    [
      page(
        'Half and half again',
        `Were there 64 changes since the last good version? You don't have to test them all. Try the one in the middle. If it's still good, the mistake is in the second half, otherwise in the first. After six rounds, only one is left.

It's the same trick as looking up a word in a dictionary, and in programming, it's called *bisecting*.`,
        dial(
          'Rounds',
          [0, 6, 2],
          (n) =>
            n === 6
              ? 'After {} rounds, **one single change** is left. That’s the one.'
              : `After {} ${n === 1 ? 'round' : 'rounds'}, **${64 / 2 ** n}** changes are still suspects.`,
          (n) => columns(`Suspects:${64 / 2 ** n}|At the beginning:64`, ''),
        ),
      ),
      page(
        'Play it again, exactly',
        `For this to work, you have to be able to repeat the bad run. The trouble is that the world has changed since then: the order has arrived, and the price is a different one.

That's why the recording also holds the *answers of the tools*. When you play it again, the agent gets the saved answers and not the current ones. Then the only thing that varies is what you've changed on purpose.`,
        links(
          'Same questions|Same tool answers|New prompt',
          'Fixed|Being tested',
          '0>0|1>0|2>1',
          'In the replay|What it’s for',
          [2],
        ),
      ),
    ],
    [
      page(
        'From mistake to test',
        `You've found the reason and fixed it. One step is still missing, and it's the one with the greatest effect in the long run: the case goes into the test. That way, the same mistake will be noticed next time *before* the release.

After a year, this list is the most valuable thing you own. The model can be replaced in an afternoon. Your three hundred cases can't.`,
        cheat(
          'When it’s suddenly worse',
          'Find a case: One that worked and now doesn’t|Record: With the answers of the tools|Swap: One part at a time|Many changes: Always test the middle one|Afterward: The case goes into the test for good',
        ),
      ),
    ],
  ),
  944: lesson(
    [
      page(
        'The brief: may it go live?',
        `“The new version of our support agent is ready. It's better in the test. Release it on Friday?” In this interview, you don't have to build anything. You have to *decide*, and explain how you got there.

The first question back should be: better at what, on how many cases, and what got worse? A new version is almost never better at everything.`,
        table(', Old, New/Solved, 71%, 76%/Wrong payments, 0, 2/Seconds, 14, 9/Cents, 12, 5'),
      ),
      page(
        'Read the table properly',
        `Faster, cheaper, and it solves more. And in the second line, there are two wrong payments. If you only look at the average, you'll miss them. For numbers like that, there's no trade-off. They're a *gate* and not a grade.`,
        walk(
          'Gates first=Wrong payments, leaks, forbidden actions. One is enough for a no.|Then the main thing=Is 76% against 71% certain with this many cases?|Then the groups=Has it become worse for some customers, such as in another language?|Last=Seconds and cents. They only count once the rest is right.',
        ),
      ),
    ],
    [
      page(
        'In four steps to everyone',
        `Suppose the payments are fixed. You still don't switch it on for everyone at once. Each step lets more people in, and between the steps, there's a look at the numbers and a way back.`,
        story(
          'Shadow=Runs alongside. Nobody sees its answers|1%=Real customers, watched closely|10%=Enough cases for certain numbers|Everyone=The old version stays ready for a week',
        ),
        choose('Shadow|1%|10%|Everyone', [
          '{}: you compare its answers with those of the old one. **No risk**, but no real reactions either.',
          '{}: about 30 people a day. **You read every conversation.**',
          '{}: now the numbers mean something. **An alarm** switches back by itself.',
          '{}: the switch for going back **still works**. It has been tried.',
        ]),
      ),
      page(
        '“The boss wants it on Friday”',
        `This follow-up isn't about technology. A plain no doesn't help anyone, and neither does a quiet yes. Offer something that's possible on Friday: all topics without payments, for 1% of the customers.

That gives the boss something to show, and you get real numbers. The payments follow when the gate is green.`,
        balance('Live on Friday', 'No wrong payments', 1),
      ),
      page(
        'When do you switch back?',
        `Decide that *before* the start, while everyone is calm. In the evening, with angry emails in the inbox, everybody has a different opinion. Write down the number, the time span and who presses the button.`,
        note(
          'Back to the old version if',
          'Wrong payments: 1|Handed to people: over 45%, for an hour|Complaints: twice as many as usual|Who decides: the person on call',
        ),
      ),
    ],
    [
      page(
        'Your answer in one minute',
        `At the end, you'll be asked for a summary. Start with the decision and not with the story of how you got there. Then two reasons, one risk and the next step. If they want to know more, they'll ask.`,
        cheat(
          'Release review',
          'Decision: Not for payments. Yes for everything else, at 1%|Because: 76% against 71% on 1,200 cases, and faster|But: Two wrong payments, cause found, fix is being tested|Next: 10% on Wednesday if the gates stay green|Back: One switch, and everyone on call knows it',
        ),
      ),
    ],
  ),
}
