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
  cheat,
  thread,
  wire,
  lanes,
  strip,
  stack,
  map,
  note,
  runs,
  balance,
  tiles,
  compare,
  story,
  lengths,
  labels,
} from '../../read/model.ts'
import { python, js } from '../../run/model.ts'

export default {
  897: lesson(
    [
      page(
        'Socks before shoes',
        `Getting dressed has a few rules. Socks before shoes, shirt before jacket. Whether you put on the shirt or the socks first doesn't matter at all.

A plan for an agent works the same way. Some jobs need the result of another one, and most don't. Draw the jobs as boxes and the “needs” as arrows, and you get a picture called a [[dependency graph]]. It holds everything you need to know about the order, and nothing more.`,
        map('Socks:2:7|Shoes:7:7|Shirt:2:3|Jacket:7:3', 'Socks>Shoes|Shirt>Jacket'),
      ),
      page(
        'Too many arrows',
        `Models like to write plans as a numbered list. That puts every job behind the one before it, even where there's no reason to. This plan for a trip has been written like that, and so it takes 17 minutes with any number of workers.`,
        sim(
          'plan',
          { plan: 'trip', workers: 2 },
          'Keep only what’s true: flights and hotel need the dates, and *Compare* needs flights, hotel and visa rules. Finish in 10 minutes.',
          'minutes<=10 links=5',
        ),
      ),
    ],
    [
      page(
        'How to find the real arrows',
        `Take two jobs and ask one question: could the second one start if the first hadn't been done? If it could, there's no arrow. “It feels tidier this way” doesn't count.

And watch out for circles. If A waits for B and B waits for A, neither will ever start. A program can spot that before the first job runs, so let it check every plan the model writes.`,
        flip(
          'A list=Dates, flights, hotel, visa, compare. Everything waits for the line above it.',
          'A graph=Only true dependencies. Flights, hotel and visa rules can run at the same time.',
          strip('Dates|Flights|Hotel|Visa|Compare'),
          runs('A:Dates Flights Flights Compare|B:Visa Hotel Hotel -'),
        ),
      ),
      page(
        'What a job should say about itself',
        `A box with the word “Hotel” isn't enough to work with. If somebody else has to do the job, whether it's a tool or another agent, they need to know when they're finished and what to give back.`,
        labels(
          'stack',
          'Goal=Three hotels near the station, under $150|Needs=The travel dates from job 1|Returns=Name, price and link for each hotel|Done when=All three are available for these dates',
        ),
      ),
    ],
    [
      page(
        'Small enough to check, big enough to matter',
        `How finely should a goal be split? “Plan the trip” is too big, because nobody can tell halfway through whether it's going well. “Open the website” is too small and only fills the list.

A good job takes a few steps and ends in something you can look at. Most plans get by with three to seven of them. If yours has thirty, it's probably two plans.`,
        balance('Few big jobs', 'Many tiny ones', 0),
      ),
    ],
  ),
  898: lesson(
    [
      page(
        'Laundry and coffee',
        `You start the washing machine, and then you make coffee. Nobody stands in front of the machine and waits for it to finish.

An agent often does exactly that. It looks for flights, waits, looks for hotels, waits. Yet both searches spend their time on somebody else's server. Starting them together is called [[fan out]], and waiting until all of them are back is the *join*.`,
        runs('One by one:Flight Flight Hotel Hotel Join|Together:Both Both Join - -'),
      ),
      page(
        'The join waits for the last one',
        `If three searches run together, you don't pay for the sum of their times. You pay for the slowest. That's good news, but it also means that a single slow server holds everyone up.`,
        dial(
          'Seconds the slowest search takes',
          [2, 12, 4],
          (n) =>
            `The other two take 2 and 3 seconds. With {} seconds for the slowest, one after the other takes ${n + 5} seconds, and together it's **${Math.max(n, 3)} seconds**.`,
          (n) => runs(`Flights:${bar(2)}|Hotels:${bar(3)}|Trains:${bar(n)}`),
        ),
      ),
    ],
    [
      page(
        'When three out of four are enough',
        `Does the join really need everybody? If you're comparing prices from ten shops, nine are nearly as good. So you can set a deadline for the join: take what's there after five seconds and say which one is missing.

For a payment and its receipt, that doesn't work. There, both have to be in. The job decides, so write the rule down next to the join.`,
        choose('Prices from ten shops|Payment and receipt|Three second opinions', [
          '{}: take what’s there after five seconds. **Name the shops that are missing.**',
          '{}: **wait for both**. Half of it would be worse than nothing.',
          '{}: two that agree are enough. **Stop the third one** and save the money.',
        ]),
      ),
      page(
        'Many hands, one mailbox',
        `Working side by side goes wrong when two jobs change the same thing. Two searches never get in each other's way. Two agents that both edit the same file do, and the last one to save wipes out the work of the first.

The simple rule: *reading* can happen side by side, *writing* gets one owner. If two jobs have to write, give each its own copy and put them together at the end.`,
        versus(
          'Fine side by side: Two searches; Two separate files; Reading the same page',
          'One after the other: Two edits of one file; Two bookings, one budget; Anything that counts up',
        ),
      ),
    ],
    [
      page(
        'Where the limits are',
        `If two workers are good, are twenty better? Only as long as there's enough that can start right away. In most plans, that's three or four jobs, and after that the workers stand around.

There's a second limit out there. The service you're calling may only allow a few requests at once. If you send twenty, it turns most of them away, and then everything takes longer than one by one.`,
        lengths(
          'One worker:12|Two workers:7|Three workers:5|Ten workers:5',
          'min',
          'An example with three jobs that can run together',
        ),
      ),
    ],
  ),
  899: lesson(
    [
      page(
        'Why dinner is never ready on time',
        `Three people are cooking. One sets the table, one turns on the oven, and one goes shopping. The oven has been hot for ages by the time the vegetables arrive. The person who went shopping has decided when you'll eat, and nobody else has.

In every plan, there's a longest chain of jobs that depend on each other. It's called the [[critical path]]. It tells you the earliest possible finish, no matter how many people help.`,
        story(
          'Shop=6 minutes, and everything waits for it.|Chop=4 minutes.|Bake=8 minutes.|Serve=1 minute. That makes 19 in total.',
        ),
      ),
      page(
        'Find it by walking backward',
        `You can calculate the chain. Start at the end and ask of each job: how long does it take from here to the finish? The answer is its own time plus the longest way after it. Computers do this in the blink of an eye, even for thousands of jobs.`,
        python(
          `minutes = {"shop": 6, "chop": 4, "oven": 5, "bake": 8, "serve": 1}
next_job = {"shop": ["chop"], "chop": ["bake"], "oven": ["bake"],
            "bake": ["serve"], "serve": []}

def to_the_end(job):
    # My own time plus the longest way after me
    rest = [to_the_end(j) for j in next_job[job]]
    return minutes[job] + max(rest, default=0)

for job in minutes:
    print(job, to_the_end(job))`,
          'Buy vegetables that are already cut: `"chop": 0`. Does the oven matter now?',
          '"chop": 4 ~> "chop": 0',
          'shop 15',
        ),
      ),
    ],
    [
      page(
        'Slack is time you can give away',
        `Setting the table takes three minutes, and there are 18 before the food is ready. That job has [[slack]]. It can start late, take longer or be interrupted by the phone, and nobody will notice.

Knowing this is useful for an agent. Jobs without slack get the fast model and the first try. Jobs with a lot of slack can go to the cheap one, or wait until something is free.`,
        parts(
          'row',
          'Shop=0 minutes of slack. A delay here delays dinner.|Oven=5 minutes of slack. It can start a bit later.|Table=15 minutes of slack. Whenever somebody has a free hand.|Bake=0 minutes of slack.',
        ),
      ),
      page(
        'Speeding up the wrong thing',
        `Making the oven twice as fast sounds like progress. Dinner is ready at the same minute as before, because the oven wasn't what everyone was waiting for.

This happens in software all the time. A team spends a week on a search that now takes one second in place of three, and the agent is no faster, since it was waiting for the model. Look for the red chain first. Then speed up something that's on it. Each box here is two minutes.`,
        compare(
          'Off the chain=The oven heats up in 1 minute and not in 5. Dinner: still 19.',
          'On the chain=Baking takes 4 minutes and not 8. Dinner: 15.',
          runs('Food:s s s c c b b b b e|Oven:o - - - - - - - - -', [9], true),
          runs('Food:s s s c c b b e - -|Oven:o o o - - - - - - -', [7], true),
        ),
      ),
    ],
    [
      page(
        'The chain can jump',
        `Shorten the red chain far enough, and another one becomes the longest. That's when more work on the first one stops paying off, and you have to look again.

So don't determine the critical path once and hang it on the wall. An agent can work it out anew each time a job finishes. It's a few lines of code and costs nothing.`,
        cheat(
          'Critical path in short',
          'What is it? The longest chain of jobs that wait for each other|What does it say? The earliest possible finish|No slack: Every delay on it delays everything|More workers: Help with everything except this chain|Check again: Whenever a job turns out longer or shorter',
        ),
      ),
    ],
  ),
  900: lesson(
    [
      page(
        'You already know the way',
        `The first time you go to a new office, you look at the map. The tenth time, you don't. Your head has kept the result.

Agents can keep results, too. If a hundred travelers ask about the same company policy, one look is enough for all of them. This is called a *cache*, and it's the easiest way to make an agent both faster and cheaper.`,
        lengths(
          'Look it up:120|Take the copy:1',
          's',
          'Two minutes for a slow policy service, against one second.',
        ),
      ),
      page(
        'The label on the jar',
        `A jar in the fridge needs a label that says what's in it and from when. For a kept result, the label is the *key*. Everything that could change the answer belongs in it. If something is missing, somebody gets a jar that isn't theirs.`,
        choose('policy|policy, company|policy, company, class, version', [
          'With the key “{}”, everyone gets the same answer. **Company A reads the rules of company B.**',
          'With the key “{}”, the companies are kept apart. But **business class gets the rules for economy**.',
          'With the key “{}”, each case has its own copy. A new version simply gets **a new key**.',
        ]),
      ),
    ],
    [
      page(
        'When does it go bad?',
        `Some results last for years, such as the number of legs on a spider. Others are out of date in minutes, like the price of a flight. The hard part of keeping things isn't storing them. It's knowing when to throw them away.

There are two ways. Either each copy gets a use-by date, or the source tells you when something has changed. The second one is safer and more work.`,
        lengths(
          'Flight price:1|Free rooms:2|Exchange rate:24|Travel policy:720',
          'h',
          'How long a copy is roughly good for. Every company sets this for itself.',
        ),
      ),
      page(
        'Keep plans as well',
        `You can keep more than data. If an agent has worked out how to file a certain kind of complaint, that plan will also fit the next one. Teams save good plans as recipes, with blanks for whatever changes.

The next time, the model doesn't have to think from the beginning. It picks the recipe, fills in the blanks, and checks whether it really fits.`,
        js(
          `const recipes = {
  'late parcel': ['find {order}', 'scan {order}', 'write to {name}'],
}
const job = { kind: 'late parcel', order: 42, name: 'Lind' }

const recipe = recipes[job.kind]
if (!recipe) {
  console.log('No recipe, the model has to think')
} else {
  for (const step of recipe) {
    // Fill in the blanks for this case
    console.log(step.replace(/{(\\w+)}/, (_, key) => job[key]))
  }
}`,
          'A case nobody has seen before: change `kind` to `’lost parcel’`.',
          "kind: 'late parcel', order ~> kind: 'lost parcel', order",
          'No recipe, the model has to think',
        ),
      ),
    ],
    [
      page(
        'Things that must never be shared',
        `A copy saves time only if it may be used again. For some results, that's not allowed, however fast it would be. Before you keep something, ask who may see it and what happens if it's old.`,
        tiles(
          'Private data=The answer for one person must not reach another.|Money=A price from this morning isn’t an offer.|Rights=Whether someone may do something can change at any time.|Chance=If every try should be different, a copy defeats the purpose.',
        ),
      ),
    ],
  ),
  901: lesson(
    [
      page(
        'The train is late',
        `You've planned the whole day, and the first train is 40 minutes late. You don't go home and start over. The hotel is booked, the bag is packed, and only the connection has to be found again.

An agent that throws away its plan at every surprise wastes most of its work. One that never changes it ends up at a platform without a train. What you want is in between: *keep what's done, and rebuild what depends on the surprise*.`,
        strip('Bag|Hotel|Train|Connection|Dinner', [2, 3], 'done|done|late|new|still fits'),
      ),
      page(
        'What is still true?',
        `Follow the arrows of your graph, starting at the job that went wrong. Everything you can reach from there has to be looked at again. Everything else stays as it is.`,
        python(
          `needs = {
    "hotel": ["dates"],
    "train": ["dates"],
    "connection": ["train"],
    "dinner": ["hotel", "connection"],
}
changed = {"train"}

# Whatever needs something that has changed has changed, too.
for _ in needs:
    for job, before in needs.items():
        if any(b in changed for b in before):
            changed.add(job)

print("look at again:", sorted(changed))
print("keep:", sorted(set(needs) - changed))`,
          'What if the dates change? Replace `"train"` in `changed` with `"dates"`.',
          'changed = {"train"} ~> changed = {"dates"}',
          'keep: []',
        ),
      ),
    ],
    [
      page(
        'Which surprise deserves a new plan?',
        `If a page takes two seconds longer than expected, nobody needs a new plan. It would only cost another call to the model. So decide beforehand what counts as a surprise.`,
        parts(
          'stack',
          'Shrug=A small delay. The job had slack anyway. Go on.|Repair=One step failed, but there’s another way to the same result.|Plan again=A result changes what comes next, or the deadline is in danger.|Ask=The goal itself can’t be reached. Only the person can change that.',
        ),
      ),
      page(
        'Tell the model what has happened',
        `For a new plan, the model needs three things: the goal, what's finished, and what went wrong. If you only send the error, it plans from the beginning. If you leave out the results, it does the same work twice.

It's worth writing this message with care, because it's the entire briefing.`,
        thread(
          'app: Goal: arrive in Rome by 20:00. Done: hotel booked. Problem: the 9:10 train is 40 minutes late, so the 13:05 connection is lost. What now?|model: Keep the hotel. Take the 14:05 connection, arrival 19:20. Move dinner to 20:30.',
        ),
      ),
    ],
    [
      page(
        'Not every plan can be saved',
        `Sometimes, there's no way left to make it in time. A good agent says so early, while you can still do something about it. “Rome by eight won't work. Nine would, or we could fly” is far better than a surprise at half past seven.

For that, it has to calculate the finish again after every change, and not only when it's finished.`,
        lanes(
          'Plan|Agent|Person',
          '0>1 Train is late|1 New finish: 20:50|1>2 Eight won’t work. Nine, or fly?|2>1 Nine is fine|1>0 Continue with 21:00',
        ),
      ),
    ],
  ),
  902: lesson(
    [
      page(
        'The slides aren’t finished, but',
        `“I have eight of ten slides. The numbers for March are still missing.” With a message like that, your colleagues can start reading. If you only said “not ready yet”, they'd have to wait.

An agent that's still waiting for one slow answer can pass on the rest already. It only has to be very clear about what's certain and what's still open.`,
        note('Trip to Rome, as of 9:02', 'Hotels: 3 found|Visa: not needed|Flights: still searching'),
      ),
      page(
        'Three states, not two',
        `Many programs only know *done* and *not done*. For partial results, you need a third state in between, and it has to travel along with the value. Otherwise, a preliminary price ends up in the final offer.`,
        flip(
          'Two states=“Price: $420.” Is that final? Nobody can tell.',
          'Three states=“Price: $420, preliminary, 2 of 3 airlines asked.” Everyone knows what it’s worth.',
          note('Offer', 'Flight: $420'),
          note('Offer', 'Flight: $420|State: preliminary|Asked: 2 of 3'),
        ),
      ),
    ],
    [
      page(
        'Use the time you’re waiting',
        `While one search hangs, other jobs can move ahead. Which ones? Exactly those whose arrows all come from finished jobs. A planner looks at this list whenever something is done and starts whatever has just become possible.`,
        python(
          `needs = {"compare": {"flights", "hotels"},
         "map": {"hotels"},
         "packing list": {"weather"}}
done = {"hotels"}

# A job can start when nothing it needs is missing.
for job, before in needs.items():
    missing = before - done
    if missing:
        print(job, "waits for", ", ".join(sorted(missing)))
    else:
        print(job, "can start NOW")`,
          'The weather has arrived: add `"weather"` to `done`.',
          'done = {"hotels"} ~> done = {"hotels", "weather"}',
          'packing list can start NOW',
        ),
      ),
      page(
        'Work that may be for nothing',
        `You could go further and start the comparison with the two airlines you have, while the third is still thinking. If it turns out to be more expensive, you've saved time. If it's cheaper, you do it again.

This is a bet, and it's worth it when the work is cheap and the result rarely changes. It's never worth it for anything that has an effect outside, such as a booking.`,
        balance('Time you may win', 'Work you may lose', -1),
      ),
    ],
    [
      page(
        'What people want to see while they wait',
        `Waiting is easier when something is visibly happening. That's true for a loading bar, and it's just as true for an agent that works for four minutes. Show the finished parts right away, and say what's being done at the moment.

One warning, though: a result that keeps changing under your eyes is worse than one that comes a bit later. Fill in empty spots, and don't rewrite what somebody is already reading.`,
        story(
          'After 2 s=“I’m looking for flights, hotels and visa rules.”|After 9 s=Three hotels appear.|After 15 s=“No visa needed.”|After 60 s=The flights are filled in, and the comparison follows.',
        ),
      ),
    ],
  ),
  903: lesson(
    [
      page(
        'The big suitcase goes in first',
        `Anyone who has packed a car knows this. Put the big suitcase in first, and the bags fit around it. Start with the bags, and the suitcase stays on the sidewalk.

With jobs and workers, it's similar. If you leave the longest job for last, one worker is busy with it while the others have long gone home.`,
        compare(
          'Long job last=Two workers, done after 9 minutes',
          'Long job first=The same work, done after 6 minutes',
          runs('A:2 2 1 6 6 6 6 6 6|B:3 3 3 - - - - - -', [8], true),
          runs('A:6 6 6 6 6 6 - - -|B:3 3 3 2 2 1 - - -', [5], true),
        ),
      ),
      page(
        'Longest first, as a rule of thumb',
        `The rule is simple: whenever someone is free, give them the longest job that can start. It isn't always perfect, but it's never very far off. Finding the truly best order would mean trying all of them, and with ten jobs that's already 3.6 million.`,
        js(
          `const jobs = [2, 3, 1, 6] // minutes
const workers = [0, 0]
const longestFirst = false // try true

if (longestFirst) jobs.sort((a, b) => b - a)
for (const minutes of jobs) {
  // Whoever is free first takes the next job.
  const next = workers.indexOf(Math.min(...workers))
  workers[next] += minutes
}
console.log('busy until', workers)
console.log('done after', Math.max(...workers), 'minutes')`,
          'Set `longestFirst` to `true`.',
          'longestFirst = false ~> longestFirst = true',
          'done after 6 minutes',
        ),
      ),
    ],
    [
      page(
        'Who gets the last seat?',
        `Order matters even more when something is scarce. Let's say a search service allows ten requests per minute, and three agents need it. One is answering a customer who's waiting, and two are updating reports for tomorrow.

Without a rule, the reports might use up everything. So give each job a priority, and keep a small reserve for whatever comes in at short notice.`,
        walk(
          'Now=Someone is waiting for the answer. These jobs always go first.|Today=Has to be done by the evening. Fills the gaps.|Sometime=Runs at night. It also needs a bit now and then, or it never finishes.',
        ),
      ),
      page(
        'Jobs that never get their turn',
        `Priorities have a dark side. If there's always something urgent, the job at the bottom waits forever. This is called *starvation*.

The usual cure is to let jobs grow more important as they wait. After an hour, even the report for tomorrow has moved up far enough to get its turn.`,
        stack('Customer is waiting|Refund, today|Report, waiting for 3 hours|Report, just arrived', 2),
      ),
    ],
    [
      page(
        'Good enough is good enough',
        `You could spend a lot of effort on the perfect order. But the times in your plan are estimates. Whether a search takes four or six seconds is something you'll only know afterward.

So use a simple rule that's quick to calculate, and use it again whenever something finishes. A rough plan that's kept up to date beats a perfect one from this morning.`,
        cheat(
          'Who goes next?',
          'Can it start? All jobs it needs are done|Is it on the longest chain? Then it goes first|Is someone waiting? Then it goes ahead of that|Is it long? Start long jobs early|Has it waited long? Move it up',
        ),
      ),
    ],
  ),
  904: lesson(
    [
      page(
        'The brief: a trip in 60 seconds',
        `“A user types *a weekend in Rome, under $600, from Berlin*. A minute later, there should be two good suggestions on the screen.” Flights take about 20 seconds, hotels 10, the weather 2. The model needs a few seconds for each thought.

Do the math out loud before you draw anything. It shows right away which design is possible and which isn't.`,
        note(
          'Time budget',
          'Understand the wish: 4 s|Searches together: 20 s|Compare: 6 s|Write: 8 s|Reserve: 22 s',
        ),
      ),
      page(
        'One plan, three searches, one join',
        `The steps are known in advance, so you don't need an agent that thinks after every search. Plan first, search side by side, and let the model compare at the end. The only loop is the one for the case that nothing fits.`,
        wire(
          'User:0:0|Planner:1:0|Flights:2:0|Hotels:2:1|Weather:2:2|Compare:1:1|Kept results:1:2',
          '0>1 Wish and budget|1>2 Starts all three at once|2>5 Up to 5 offers|3>5 Up to 5 offers|4>5 Forecast|6>5 Copies from the last hour|5>0 Two suggestions',
          [5],
        ),
        walk(
          'Plan=The model turns the sentence into dates, places and a budget.|Search=Three calls at once, each with a limit of 25 seconds.|Compare=Code removes whatever is too expensive. The model picks from the rest.|Answer=Two suggestions with price, source and time of the search.',
        ),
      ),
    ],
    [
      page(
        '“The flight search takes 50 seconds today”',
        `This follow-up tests whether your plan can bend. There are three levers: wait less, show something earlier, or use an older copy. You don't have to pick only one of them.`,
        tiles(
          'Cut it off=After 25 seconds, the comparison starts without it.|Show parts=Hotels and weather appear, and the flights say “still searching”.|Take a copy=Prices from the last hour, clearly marked as such.|Say so=“Prices may have changed” is honest, and it’s better than a blank screen.',
        ),
      ),
      page(
        'Slow day, tight plan',
        `The flight search is slow today, and there's no way around that. The policy has to be looked up live as well. See whether you really need three workers to be done by minute eight.`,
        sim(
          'planner',
          { index: 66 },
          'Take away one worker and still finish by minute eight. Leave the delay and the live policy as they are.',
          'resolved=1',
        ),
      ),
    ],
    [
      page(
        'Say what you’ve left out',
        `A good answer in an interview ends with what the design *can't* do. This one doesn't book anything. It doesn't know about train strikes. And its prices are a few minutes old.

That may feel like admitting weaknesses. To the person across the table, it sounds like somebody who has run such a system before.`,
        versus(
          'Leaves out: Booking; More than two suggestions; Trips with five stops',
          'Because: Needs a person’s yes; Nobody reads ten; Too long for a minute',
        ),
      ),
    ],
  ),
}
function bar(n: number) {
  return Array.from({ length: 12 }, (_, i) => (i < n ? 's' : '-')).join(' ')
}
