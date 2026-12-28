import {
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  ladder,
  lengths,
  lesson,
  lines,
  logs,
  page,
  parts,
  race,
  shifts,
  states,
  steps,
  story,
  table,
  tiles,
  topo,
  walk,
} from '../../read/model.ts'
import { js, python } from '../../run/model.ts'

export default {
  2094: lesson(
    [
      page(
        'Not a request, not a night shift',
        `So far, a job took a few milliseconds or a few hours. Now Elin wants to observe a star for *three weeks*: every clear night one picture, then compare them all. If it changes, ask the team and book a bigger telescope.

You could write this as a normal program with a loop and a “sleep until tomorrow”. It’s twenty lines long. It works perfectly on your desk, and it will never once work for real.`,
        code(
          `for night in range(21):
    wait_for_clear_sky()
    pictures.append(take_picture("mira"))
    sleep(until="tomorrow 20:00")

if changed(pictures):
    ask_the_team()`,
          [3],
          'What happens to “pictures” if the machine restarts on night 12?',
        ),
      ),
      page(
        'No program lives that long',
        `Programs die, and usually it’s no accident. You release a new version twice a week, and each time all of the old programs are stopped. Machines get their updates. Racks are moved. In three weeks, that happens to every program at least six times.

And each time, everything that was only in its memory is gone: which night it is, which pictures there are, and that somebody’s waiting for the result.`,
        dial(
          'Restarts per week',
          '1|*2|7|14',
          (n) =>
            `With {} ${n === 1 ? 'restart' : 'restarts'} a week, an errand of three weeks meets **${n * 3}** of them.`,
          (n) =>
            shifts(
              `Errand:0-21 three weeks|Program:${Array.from({ length: Math.min(n * 3, 21) }, (_, i) => `${((21 / Math.min(n * 3, 21)) * i).toFixed(1)}-${((21 / Math.min(n * 3, 21)) * (i + 1)).toFixed(1)}*`).join(';')}`,
              'days',
            ),
        ),
      ),
    ],
    [
      page(
        'The errand and the program are two things',
        `Here’s the idea that this whole unit is based on. The *errand* lives in the database: which one it is, how far it’s got, what it’s found out so far. The *program* is only the hand that moves it on. It takes an errand, does one step, writes down the result, and forgets it.

The next step can be done by quite a different hand, on another machine, a week later.`,
        topo(
          'database Errand 31:1.5:0*|worker Hand, Mon:0:1.2|worker Hand, Tue:1.5:1.4|worker Hand, later:3:1.2',
          'Hand, Mon>Errand 31:step 1|Hand, Tue>Errand 31:step 2|Hand, later>Errand 31:step 3',
        ),
      ),
      page(
        'Small steps',
        `How large should a step be? If it lasts for five days and the program is restarted every four, it’ll never be finished. That’s no joke, it has happened to many teams, and it’s hard to notice: the machine is always busy.

So the rule is: a step is much shorter than the time between two restarts. And everything that took effort gets written down immediately.`,
        walk(
          ':camera: Picture 12=The camera takes it. That was three hours of work.|:letters: Note=“Night 12 done, picture 88.” Now it can’t be lost anymore.|:zap: Restart=The program dies while it’s waiting for tomorrow.|:user: Another one=It reads “night 12 done” and goes on with night 13.',
        ),
      ),
    ],
    [
      page(
        'What you gain along the way',
        `If every errand is a row in a table, you can ask it things. How many are on the road? Which ones have been stuck for a week? What did number 31 do on Tuesday? With a program that sleeps somewhere, nobody can answer that.

People who run such systems say this is worth even more than surviving a restart. You can finally *see* what’s going on.`,
        table(
          'Errand|Star|Step|Since\n31|Mira|waits for night 13|today\n32|Vega|waits for Elin|3 days\n33|Algol|waits for clear sky|9 days!!\n34|Izar|done|yesterday',
        ),
      ),
    ],
  ),
  2095: lesson(
    [
      page(
        'A state machine by hand',
        `You could now write everything as a table of states: if the state is “booked”, then do this and set it to “picture”. For four steps, that’s all right. With loops, choices and errors, the twenty lines soon turn into a thousand, and nobody can read them anymore.

It would be nice if you could keep the simple program with its loop, and it would *still* survive a restart. That’s possible, and the trick is pretty.`,
        states(
          'open:0:0.6|booked:1.6:0|asked:3.2:0.6|done:1.6:1.4',
          'open>booked book|booked>asked mail|asked>done yes|asked>open no',
          'booked',
        ),
      ),
      page(
        'Play the diary again',
        `Every time the program does something outside, the result goes into a *diary*: “booked: number 77”. If the program dies, a new one starts at the very top. But when it comes to “book a telescope”, it first looks into the diary. There’s already a 77. So it doesn’t book anything, takes the 77, and goes on.

It runs through all the steps that are done in a few milliseconds, and it stands exactly where the old one stood.`,
        walk(
          ':list: Top=The new program begins at line one, as if nothing had happened.|:letters: Look up the star=It’s in the diary: magnitude 6.2. Taken over.|:letters: Book=It’s in the diary: number 77. Nothing is booked.|:zap: Write to Elin=Not in the diary. Now it really does something.',
        ),
      ),
    ],
    [
      page(
        'The program has to be predictable',
        `This only works if the program takes the same way every time. If it asks for the time or rolls dice, it could turn left at the second go, where it turned right before. Then the diary no longer fits.

So everything that could be different goes into the diary as well: the time, chance, any question to another system. The rest of the program only decides, based on what’s written there. This is called [[durable execution]].`,
        python(
          `diary = []                      # survives a crash
clock = [21, 23]                # the hour at each start
use_diary = False               # try True

def note(name, value):
    if len(place) < len(diary):
        place.append(name)
        return diary[len(place) - 1]
    place.append(name)
    diary.append(value)
    return value

for start in range(2):          # two starts, one crash
    place = []
    hour = clock[start]
    if use_diary:
        hour = note("hour", hour)
    way = "wait" if hour < 22 else "take the picture"
    print(f"start {start + 1}: it's {hour}:00, {way}")`,
          'The time belongs into the diary as well. Set `use_diary` to `True`.',
          'use_diary = False               # try True ~> use_diary = True',
          "start 2: it's 21:00, wait",
        ),
      ),
      page(
        'The gap that always remains',
        `Doing something and noting it are two things. If the power goes out *between* them, the telescope is booked, and the diary doesn’t know it. The new program books again.

No system in the world can close this gap from its side. So every step needs a [[key|idempotency key]] that’s the same the second time: “errand 31, step 2”. Then the other side can say: “I’ve already done that, here’s your 77.”`,
        ladder(
          'Program|Diary|Palma',
          '0>2:4:16:book, key 31-2|2>0:20:32:number 77|0>2:54:66:book, key 31-2|2>0:70:82:still 77!|0>1:88:96:77',
          '0:38:power out',
        ),
      ),
    ],
    [
      page(
        'You don’t have to build it yourself',
        `There are engines that keep the diary for you: Temporal, which came out of Uber’s Cadence, the Step Functions at Amazon, and Durable Functions at Microsoft. You write a normal program, and they take care of the diary, the alarms and the repetitions.

In an interview, don’t say only the name. Say what’s inside: a diary for each errand, steps with a key, and a program that’s played again from the top.`,
        compare(
          ':check: Yes=Orders, contracts, observations: many steps, days or weeks, money or people involved.',
          ':x: No=A lookup, a counter, a page view. For something that lasts 5 ms, the diary would be the slowest part.',
        ),
      ),
    ],
  ),
  2096: lesson(
    [
      page(
        'A sleeping program is a bad alarm',
        `Errand 31 has to go on in nine days. “Sleep for nine days” is one line, and the program just sits there, using a little memory. With ten errands, nobody minds. With a million of them, you’re paying for whole racks full of sleepers.

And you already know what happens at the next restart. So the alarm has to go into the database, like everything else that mustn’t get lost.`,
        columns(
          '10 sleepers:0.01|100,000 sleepers:100|1 million:1000',
          ' GB',
          'If each one needs a megabyte',
        ),
      ),
      page(
        'Sort them by time',
        `A row for each alarm: *when*, and *for whom*. And once a second, somebody asks: “which ones are due?” If the rows lie there in any order, all the million of them have to be read, every second, to find two.

If they’re sorted by time, only the front counts. Read the first one. It’s not due yet? Then none of the others is, either. Done.`,
        flip(
          'In any order=A million rows a second, and 999,998 of them aren’t due.',
          'Sorted by time=Two that are due, and one that says “from here on, nobody”.',
          logs('Alarms:9d#a 3h#a now#b 2d#a 7h#a now#b 5d#a 1h#a'),
          logs(
            'Alarms:now#b now#b 1h#a 3h~ 7h~ 2d~ 5d~ 9d~',
            'Reading stops at the first one that isn’t due',
          ),
        ),
      ),
    ],
    [
      page(
        'Everyone wants 22:00',
        `On average, there’s only one alarm per second. That sounds comfortable. But people like round numbers: “every evening at ten”. So 200,000 alarms go off in the same second, and an hour later, your machines have nothing to do.

Ask yourself whether “at ten” has to mean *exactly* ten. Usually, “shortly after ten” is fine. Spread over five minutes, this wave turns into 670 alarms a second.`,
        flip(
          '22:00 sharp=200,000 at once. The rest of the night, nothing.',
          'Shortly after ten=670 a second, for five minutes.',
          columns('before:1|at ten:200000|after:1', ''),
          columns('before:1|first minute:670|second:670|fifth:670|after:1', ''),
        ),
      ),
      page(
        'Several who look, and nobody twice',
        `One machine that looks isn’t enough: if it dies, nobody gets up tomorrow. So there are three of them. But then all three find the same alarm and wake Elin three times.

You know two remedies. Cut the alarms into lanes, and each lane has one owner, with a lease. Or whoever takes an alarm marks it: “mine, for thirty seconds”. If that one dies, the mark runs out, and someone else takes it.`,
        shifts(
          'Machine 1:0-22! takes it, dies|Mark:0-30* mine, for 30 s|Machine 2:30-44 takes it again',
          's',
          '30 mark runs out',
          'The alarm is late, but it isn’t lost',
          50,
        ),
      ),
    ],
    [
      page(
        'Better late than lost',
        `What do you promise? “In time” is impossible: a machine could be busy, a lane might just be changing its owner. So promise two other things. *Never too early*, and *never lost*. And measure how late the alarms are: 99 of 100 within two seconds, for example.

If all the machines were down for an hour, a thousand alarms are overdue. Then don’t throw them all into the kitchen at once. Let them in slowly.`,
        tiles(
          ':clock: Never early=“In nine days” is never eight.|:shield: Never lost=It’s on disk, in several copies.|:check: Maybe twice=So each alarm has a key.|:scale: Usually punctual=99 of 100 within two seconds.',
        ),
      ),
    ],
  ),
  2097: lesson(
    [
      page(
        'Four steps, four systems',
        `Elin’s errand needs money from the budget, a night in Palma, a night in the Andes, and in the end, all observatories in the world are to be told. Four steps in four different systems, two of which don’t even belong to you.

The Andes say no: fully booked. The money’s gone already, and Palma is reserved. In a database, you’d now say “roll back”. But there’s no database that all four of them share.`,
        topo(
          'user Errand 31:0:1.4|database Budget:2.4:0*|telescope Palma:2.4:0.95*|telescope Andes:2.4:1.9x|cloud World:2.4:2.85',
          'Errand 31>Budget:done|Errand 31>Palma:done|Errand 31>Andes:nox|Errand 31-World',
        ),
      ),
      page(
        'For each step, a way back',
        `So you undo it yourself. For each step, you write a second one that takes it back: “set money aside” has “return the money”, “book” has “cancel”. If something goes wrong, you do these in the *opposite order*. This is called a [[saga]], and the idea is from 1987.

It isn’t the same as rolling back. In the meantime, others could see the booking. And the budget shows two lines, one out and one in, not none.`,
        js(
          `const goBack = false               // try true
const steps = [
  { name: "set money aside", undo: "return the money" },
  { name: "book Palma", undo: "cancel Palma" },
  { name: "book the Andes", undo: "cancel the Andes" },
]
const done = []
const run = step => {
  if (step.name.includes("Andes")) throw Error("fully booked")
  console.log("+", step.name)
  done.push(step)
}

try {
  for (const step of steps) run(step)
} catch (problem) {
  console.log("!", problem.message)
  if (goBack) for (const step of done.reverse())
    console.log("-", step.undo)
}
console.log("finished")`,
          'Take back what’s already been done, in the opposite order. Set `goBack` to `true`.',
          'const goBack = false               // try true ~> const goBack = true',
          '- cancel Palma\n- return the money',
        ),
      ),
    ],
    [
      page(
        'The step after which there’s no way back',
        `Some steps can’t be undone. An email has been read. A telegram to all observatories is out in the world, and forty telescopes are turning. “Sorry, false alarm” isn’t undoing, it’s embarrassing.

So put these steps at the *end*, behind everything that could say no. There’s a point in each errand from which it only goes forward. In front of it, you go back if there’s a problem. Behind it, you try again until it works.`,
        flip(
          'Alert the world early=The Andes say no. And forty telescopes are already turning.',
          'Alert the world last=The Andes say no. Two cancellations, and nobody noticed.',
          shifts('Errand:0-3 money;3-6* alert!;6-9 Palma;9-12! Andes: no', ''),
          shifts('Errand:0-3 money;3-6 Palma;6-9! Andes: no;9-12? alert', ''),
        ),
      ),
      page(
        'What if going back fails?',
        `Palma is supposed to cancel, and Palma doesn’t answer. You can’t give up now, or there’ll be a booking forever that nobody wants. So the way back has only one rule: *try until it works*. Wait longer each time, use the same key, and write every attempt into the diary.

If it still doesn’t work after a day, a person has to look at it. That’s allowed. It just mustn’t happen silently.`,
        story(
          ':x: Andes=Fully booked. We go back.|:clock: Cancel Palma=No answer. Try again in a minute.|:clock: Once more=No answer. In five minutes.|:check: Third time=“Canceled.” The money goes back as well.',
        ),
      ),
    ],
    [
      page(
        'Reserve first, buy later',
        `Even better than going back is not having gone so far. Many systems know a *reservation*: “Palma is yours for one hour. If you don’t confirm, it’s free again.” Get all the reservations first. If they’re all there, confirm them, one after the other.

If your errand dies in the middle, nobody has to clean up. The reservations run out by themselves. You know this from the lease, and from the cinema.`,
        steps(
          'Reserve money, for one hour|Reserve Palma and the Andes, for one hour|All three there? Then confirm them|If not, do nothing, and it goes away by itself',
        ),
      ),
    ],
  ),
  2098: lesson(
    [
      page(
        'The slowest computer in the system',
        `Before a big telescope is used, Elin has to say yes. That’s one step in the errand, like any other. But it doesn’t take 80 ms. It takes ten minutes, or five days, or Elin is on a boat and won’t read any mail until August.

Many designs have a box with “approval” in it, and nobody asks what happens inside. Do ask. It’s where most errands spend most of their time.`,
        lengths(
          'Book Palma:0.1|Take the picture:10800|Elin says yes:93600',
          's',
          'Where a typical errand spends its time',
        ),
      ),
      page(
        'Wait without waiting',
        `While Elin’s thinking, no program should be running. The errand writes “waits for Elin” into its diary, sets an alarm for the reminder, and goes to sleep. It’s only a row now, and it costs nothing.

The mail contains a link with the number of the errand and the question. If Elin taps on it, the answer is a *signal*: it’s written into the diary, and the errand wakes up. Whichever comes first, the answer or the alarm.`,
        ladder(
          'Errand|Database|Elin',
          '0>2:4:16:yes or no?|0>1:20:28:wake me in 8 h|2>1:62:72:yes!|1>0:76:84:get up',
          '0:40:asleep',
        ),
      ),
    ],
    [
      page(
        'Never is an answer, too',
        `Of a hundred questions, eight are never answered. Someone has left the company, or the mail is in the spam folder. If you don’t plan for that, these eight errands hang forever, and nobody notices, because hanging makes no noise.

So every wait needs an end. After eight hours, a reminder. After twenty, somebody else is asked. After three days, there’s a decision that can be made without people, usually “no”.`,
        choose(
          'After 10 minutes|After 9 hours|Never',
          [
            'Elin answers {}. The alarm is **deleted**.',
            'Elin answers {}. The **reminder** has helped.',
            'Elin answers {}. **Kai** is asked, and says yes after 21 hours.',
          ],
          (i) =>
            shifts(
              [
                'Errand:0-1* asks;1-4 goes on',
                'Errand:0-1* asks;1-8? sleeps;8-9* reminds;9-14 goes on',
                'Errand:0-1* asks;1-8? sleeps;8-9* reminds;9-20? sleeps;20-21* asks Kai;21-24 goes on',
              ][i],
              'h',
              '',
              '',
              24,
            ),
        ),
      ),
      page(
        'Two answers at once',
        `At hour 20, Kai is asked. At hour 21, Kai says yes. And at hour 21 and one second, Elin comes back from vacation and says *no*. What now?

The first one counts, and the second one is told so: “Kai has already decided.” For that, the diary has to accept exactly one answer to each question. It’s a small check, but if it’s missing, the telescope is booked and canceled at the same time.`,
        table('Hour|Who|Answer|Result\n21:00:00|Kai|yes|counts\n21:00:01|Elin|no|“Kai was quicker”!!'),
      ),
    ],
    [
      page(
        'Be kind to the people in your system',
        `Whoever gets thirty reminders a day reads none of them. So collect: one mail in the morning with five questions is better than five mails. Put everything that’s needed for the decision into it, and two buttons. And say what happens if nobody answers.

A good question can be decided within ten seconds. If it takes ten minutes, it’s left for tomorrow, and tomorrow never comes.`,
        compare(
          ':mail: Bad=“Errand 31 needs your attention. Please log in.”',
          ':check: Good=“Mira is 14 times brighter. Use Palma tonight, 3 hours? Yes / No. Without an answer, Kai decides at 18:00.”',
        ),
      ),
    ],
  ),
  2099: lesson(
    [
      page(
        'The new version meets old errands',
        `You improve the recipe: before booking, the weather is to be checked. A small change, one more line. Then you release it, and at that moment 4,000 errands are on the road, some of them for two weeks already.

They’re all played again from the top, now with the *new* program. In their diary, the second entry is “booked: 77”. But the new program expects the weather there.`,
        logs(
          'Diary of 31:star=6.2 booked=77 Elin=yes|New program:star=6.2 weather?! booked Elin',
          'The second entry doesn’t fit anymore',
        ),
      ),
      page(
        'In the best case, it’s noticed',
        `If you’re lucky, the engine compares: “In the diary, there’s a booking here, and you’re asking about the weather. Something’s wrong.” Then the errand stops, and someone has to look at it. That’s annoying, but it’s safe.

If you’re unlucky, nobody compares, and the program takes “77” for the temperature.`,
        flip(
          'Checked=“Expected: booking. Got: weather.” The errand stops and calls for help.',
          'Not checked=The temperature is 77 degrees. The errand happily goes on.',
          table('Diary says|Program asks|\nbooked: 77|weather?|stop!!'),
          table('Diary says|Program asks|\nbooked: 77|weather?|77 degrees'),
        ),
      ),
    ],
    [
      page(
        'Each one keeps its recipe',
        `The simplest solution: whoever set off with version 1 also finishes with version 1. New errands get version 2. For a while, both run side by side, and each errand has its version written on it.

After three weeks, almost all the old ones are home. *Almost.* Look it up before you delete version 1. A few of them are waiting for a clear sky, and they’ll need it for another week.`,
        lines(
          'Version 1:4 3.4 2.9 2.3 1.7 1.2 0.6 0.1 0|Version 2:0 0.6 1.1 1.7 2.3 2.8 3.4 3.9 4',
          'four weeks',
          'thousand errands',
        ),
      ),
      page(
        'A sign at the fork',
        `Sometimes three weeks are too long: there’s a mistake in version 1, and *everyone* needs the fix. Then you put a sign into the program: “Is there anything about the weather in your diary? No, and you’re already past this point? Then take the old way.”

The sign itself is noted in the diary. So each errand always takes the same way, even if it’s played again ten times.`,
        python(
          `careful = False                  # try True

def recipe(diary):
    plan = ["star", "weather", "book", "ask Elin"]
    if careful and "book" in diary \\
            and "weather" not in diary:
        plan.remove("weather")    # it's already past it
    return plan

for diary in (["star"], ["star", "book"],
              ["star", "book", "ask Elin"]):
    plan = recipe(diary)
    fits = plan[:len(diary)] == diary
    todo = plan[len(diary):] or ["nothing"]
    print(f"{len(diary)} steps done:",
          "fits, next: " + todo[0] if fits else "BROKEN")`,
          'Let those who are already past it keep the old way. Set `careful` to `True`.',
          'careful = False                  # try True ~> careful = True',
          '/^(?![^]*BROKEN)[^]*fits/',
        ),
      ),
    ],
    [
      page(
        'Short errands are easier to change',
        `The longer an errand lives, the more versions you have to keep in mind. After a year, there could be thirty of them. So cut long errands: when a chapter is over, the errand ends and starts a new one, with a short summary and an *empty* diary.

That has a second advantage. A diary with 50,000 entries takes a while to read, and it has to be read at every restart.`,
        walk(
          ':list: Week 1=Errand 31 observes. Diary: 40 entries.|:letters: Summary=“Mira, 7 pictures, still rising.”|:play: Week 2=Errand 31b starts with this summary, an empty diary, and the newest recipe.|:trash: Version 1=Nobody has needed it for longer than a week.',
        ),
      ),
    ],
  ),
  2100: lesson(
    [
      page(
        'Elin presses a button',
        `At nine in the morning, Elin starts a new calculation for 9,000 stars. Three seconds later, 99 other people come along, each with ten small jobs. There are sixty helpers, and each job takes a minute.

If there’s only one line, the others stand behind Elin. Their ten little jobs take two and a half *hours*. Elin didn’t do anything wrong. Your line did.`,
        shifts(
          'Elin:0-150! 9,000 jobs|99 others:0-150? wait;150-167 done',
          'min',
          '',
          'One line, first come, first served',
        ),
      ),
      page(
        'A line for each',
        `Give each customer their own line, and let the helpers take turns: one from Elin, one from Kai, one from Thabo, and so on. Whoever has only ten jobs is done after ten rounds. Then their line is empty, and Elin gets more and more helpers.

In the end, Elin’s 9,000 jobs are finished at almost the same time as before. Nobody’s lost anything, and 99 people are happy. This is called [[fair queueing]].`,
        python(
          `lines = {
    "Elin": ["elin"] * 9,
    "Kai": ["kai"] * 2,
    "Thabo": ["thabo"] * 2,
}
in_turns = False                 # try True

order = []
while any(lines.values()):
    for name, line in lines.items():
        while line:
            order.append(line.pop(0))
            if in_turns:
                break            # next customer, please

print(" ".join(order))
for name in lines:
    last = len(order) - order[::-1].index(name.lower())
    print(f"{name}: done after job {last}")`,
          'After each job, it’s the next customer’s turn. Set `in_turns` to `True`.',
          'in_turns = False                 # try True ~> in_turns = True',
          'Thabo: done after job 6',
        ),
      ),
    ],
    [
      page(
        'A helper disappears',
        `A helper takes a job, and then its machine dies. Who notices? If the job was deleted from the line when it was taken, it’s gone for good.

So it isn’t deleted. It becomes *invisible* for a while, say five minutes. If the helper is done, it says “finished”, and only then the job disappears. If it says nothing, the job shows up again after five minutes, and the next one takes it.`,
        states(
          'waiting:0:0.6|hidden:1.7:0.6|gone:3.4:0.6',
          'waiting>hidden taken|hidden>gone finished|hidden>waiting 5 min',
          'hidden',
        ),
      ),
      page(
        'How long should it be invisible?',
        `If it’s too short, a slow helper is overtaken: the job is visible again, and a second one starts with it. Now two are working on the same thing. If it’s too long, a dead helper isn’t noticed for an hour.

The way out: choose a short time, and the helper reports in between: “I’m still here, please extend.” That’s the lease once more. If there’s a job that kills three helpers in a row, it goes into a separate line, for people.`,
        dial(
          'Minutes invisible',
          '1|*5|60',
          (n) =>
            `With {} ${n === 1 ? 'minute' : 'minutes'}, ${n === 1 ? 'a job of three minutes is **done three times**' : n === 5 ? 'a dead helper costs **five minutes**, and nothing’s done twice' : 'a dead helper costs **a whole hour**'}.`,
          (n) =>
            shifts(
              `Helper 1:0-${n === 1 ? 3 : 1}${n === 1 ? ' works' : '! dies'}|Invisible:0-${Math.min(n, 9)}*|Helper 2:${n === 1 ? '1-4 works, too' : n === 5 ? '5-8 takes over' : '9-9.3'}`,
              'min',
              '',
              '',
              9,
            ),
        ),
      ),
    ],
    [
      page(
        'Not more than the kitchen can take',
        `Sixty helpers can start sixty jobs at once. But each job asks the catalog, and it can only take forty questions at a time. So it isn’t the helpers who decide, but the weakest part behind them.

Give each *thing* a limit, not only the helpers: at most forty at the catalog, at most two at each telescope. Whoever finds it full doesn’t stand there waiting. They take a job of another kind.`,
        parts(
          'row',
          ':users: Helpers=60 at once. That’s how much we can start.|:database: Catalog=40 at once. More would make it slow for everyone.|:telescope: Palma=2 at once. There’s only one dome.|:user: Per person=No limit as long as there’s room. Then in turns.',
        ),
      ),
    ],
  ),
  2101: lesson(
    [
      page(
        'Nine days for one star',
        `Everything together now. A flash is found, and it looks like a supernova. Somebody has to take a spectrum of it: with a big telescope, twice, nine days apart. That needs money, a booking, a clear sky, and the yes of a person. In the end, a file goes into the catalog.

In front of you, there’s an empty sheet. Begin with the errand itself, not with the boxes.`,
        steps(
          'Look the star up in the catalog|Reserve a big telescope for tonight|Ask Elin: yes or no?|First spectrum|Wait for nine days|Second spectrum, compare, file it',
        ),
      ),
      page(
        'What could happen at every step?',
        `Go through it line by line, and ask three questions each time. What if the power goes out right *after* it? What if the other side says no? And what if nobody answers at all?

You’ll find that four remedies are enough for everything: a diary, a key, an alarm, and a way back. If you can say for each step which of them it needs, you’ve finished the design.`,
        table(
          'Step|Power out|No|Silence\nReserve|key|next telescope|try again\nAsk Elin|diary|stop, return|deputy!!\nWait 9 days|alarm|–|–\nSpectrum|key|clouds, tomorrow|try again',
        ),
      ),
    ],
    [
      page(
        'Draw it with four boxes',
        `One place that keeps the diaries and alarms: a store, cut into ranges by the number of the errand. A few helpers that take the next step, and any of them can do any errand. A line in between. And the outside world: telescopes, people, catalog.

None of these boxes is new. You’ve built every one of them during the last ten units.`,
        choose(
          'A helper|Palma|The line',
          [
            'If {} dies, another one plays the diary again. **Nobody notices.**',
            'If {} doesn’t answer, the step is tried again, later and later, or it goes **to the Cape**.',
            'If {} is gone, the alarms in the store **still know** what’s due. It’s filled up again.',
          ],
          (i) =>
            topo(
              `database Diaries:0:0.6*|queue Line:1.3:0.6${i === 2 ? 'x' : ''}|worker Helpers:2.6:0.6${i === 0 ? 'x' : ''}|telescope Palma:3.9:0${i === 1 ? 'x' : ''}|person Elin:3.9:1.2`,
              'Diaries>Line:due|Line>Helpers|Helpers>Palma|Helpers>Elin',
            ),
        ),
      ),
      page(
        'Don’t hold on to anything',
        `A tempting mistake: “This star belongs to errand 31 for nine days, nobody else may touch it.” A lock over nine days is a wall. Everyone else is standing in front of it, and if the errand hangs, it’ll be there forever.

Hold only things that somebody really can’t share, and only for as long as you’re using them: Palma, tonight, for three hours. In between, let go.`,
        race('For all nine days:216|Only while used:6', 'h', 'How long the others have to wait'),
      ),
    ],
    [
      page(
        'What goes with you from the errands',
        `The errand lives in the database, and programs only push it along. Write down every step. Alarms are rows, not sleepers. Each step has a way back, until the one that has none. And people are slow, forgetful, and right.

There’s one thing that we’ve always assumed: that there’s a line between the mountains. Tomorrow, it’s going to snow in the Andes. How does an observatory go on working if it’s alone for eleven days?`,
        cheat(
          'Long errands',
          'Diary: Play it again, and the program stands where it stood|Key: The same step twice counts once|Alarm: A row, sorted by time|Way back: In the opposite order, until it works|No way back: At the very end|People: Reminder, deputy, and an end|New recipe: Each errand keeps its own|Lines: In turns, and hidden, not deleted',
        ),
      ),
    ],
  ),
}
