import {
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  fleet,
  flip,
  formula,
  jobs,
  lengths,
  lesson,
  loop,
  page,
  parts,
  race,
  ride,
  steps,
  story,
  strip,
  table,
  talk,
  term,
  tiles,
  trunk,
  walk,
} from '../../read/model.ts'
import { shell } from '../../run/model.ts'

const smooth = (n: number) => Math.round(0.97 ** n * 100)
const tests = (n: number) => Math.ceil(Math.log2(n))

export default {
  1933: lesson(
    [
      page(
        'The note next to the phone',
        `The cable car in Arven has a small app. It answers three questions: does the cable run today, what does a ticket cost, and when does the last cabin go down? Two thousand guests look at it every day.

Jonna writes most of the code. When something new is ready, it has to get from the laptop to the guests. For that, there’s a yellow note next to the phone, written by Wim, who has run the valley station for thirty years. It has eleven steps, and step seven is underlined twice.`,
        ride(
          'Valley:Jonna’s laptop|Summit:2,000 guests',
          '0.45 coral A new version',
          'Every change has to get up the mountain somehow',
        ),
      ),
      page(
        'Ninety-seven percent isn’t much',
        `Wim is careful. In 97 of 100 cases, a step goes well. That sounds like somebody you’d trust with your house keys. But a release only works if every single step works.`,
        dial(
          'Steps',
          [1, 25, 11],
          (n) =>
            `With {} steps, everything goes well in **${smooth(n)}%** of all releases. ${n < 4 ? 'Nobody would notice.' : n < 9 ? 'Something is off every now and then.' : n < 15 ? 'That’s a bad evening about every ' + (n < 12 ? 'third or fourth' : 'third') + ' time.' : 'More than every third release goes wrong, and nobody was careless.'}`,
          (n) => columns(`Smooth:${smooth(n)}|Rough:${100 - smooth(n)}`, '%'),
        ),
      ),
    ],
    [
      page(
        'One server out of eight',
        `On August 1, 2012, a trading company in the United States paid a high price for a forgotten step. New software had been copied by hand to eight servers, one after another. One of them was left out, and nobody checked.

When the stock market opened, the old program on that one server woke up. In 45 minutes, it sent more than four million orders that nobody wanted. Knight Capital lost over 460 million dollars, more than the company could survive.

The people there weren’t careless. They had a list, just like Wim.`,
        fleet(
          'Servers:new new new new new new new old!',
          'Seven out of eight steps were done correctly',
        ),
      ),
      page(
        'A list for people, a list for machines',
        `The knowledge on the note is valuable. It’s only written for the wrong reader. A person skips lines, gets a phone call, and remembers that step nine wasn’t needed last time. A machine reads every line, every time, at the same speed on Saturday night.

So take the note and turn it into a program. That’s the whole first step, and it doesn’t need any new tool.`,
        flip(
          'The note=Clear enough, if you’ve done it before. What does “the usual folder” mean? Ask Wim.',
          'The script=The same three steps. Whoever starts it gets the same result, and next month it still knows the folder.',
          table(
            'No.,What to do/5,Save the old version/8,Copy the new files (usual folder!)/11,Look if it works',
          ),
          code('cp -r live backup\ncp -r new/. live\ncurl --fail https://arven.example', [1]),
        ),
      ),
    ],
    [
      page(
        'Three letters, then three more',
        `Now you know the problem that this course is about. Its name consists of two halves.

[[CI|continuous integration]] stands for continuous integration: everybody’s changes come together often, and a machine checks them each time. CD has two meanings. With [[continuous delivery]], every change that passes is ready to go, and a person presses the button. With [[continuous deployment]], nobody presses anything. What passes goes up.

Both need the same thing first: a way up that doesn’t depend on somebody’s memory.`,
        tiles(
          'Integration=Bring changes together every day, and test each one.|Delivery=Whatever is on the main line could go live now.|Deployment=And it does, without anybody asking.',
        ),
      ),
    ],
  ),
  1934: lesson(
    [
      page(
        'Two copies of one page',
        `Emre runs the cabins, but writes code as well. In December, Emre starts on the winter timetable, and Jonna starts on new prices. So that nobody gets in the way of anybody, each of them works on a [[branch]], a copy of the code with a line of its own.

That’s comfortable. Nothing moves, nothing breaks, nobody has to ask. For three weeks, they don’t see each other’s work at all.`,
        trunk(
          'main:0,1,8?=and now?|prices:1>2,3,4,5,6>8|winter:1>2,3,4,5,7>8',
          'Two branches, and one day on which they have to become one again',
        ),
      ),
      page(
        'What Git can do alone',
        `Putting two branches back together is called a [[merge]]. Git compares both of them with the page they started from. Most of the time, that’s easy.`,
        flip(
          'Different lines=Jonna has changed line 1, Emre line 3. Git takes both, and nobody has to do anything.',
          'The same line=Both have changed line 1. Git can’t know who’s right. It writes both versions into the file and waits for a person. That’s a merge conflict.',
          code('adult 26     # Jonna\nchild 12\nlast cabin 17:00   # Emre', [0, 2]),
          code('<<<<<<< prices\nadult 26\n=======\nadult 25\n>>>>>>> winter', [1, 3]),
        ),
      ),
    ],
    [
      page(
        'Twice the time, four times the trouble',
        `After a day, each of them has changed three lines. There are nine ways in which one of Jonna’s lines can meet one of Emre’s. After two days it’s six lines each, and 36 ways. The trouble doesn’t grow like the time. It grows like its square.`,
        dial(
          'Days apart',
          '1|*2|5|10|21',
          (d) =>
            `After {}, each of them has changed ${d * 3} lines, so there are **${(d * d * 9).toLocaleString('en-US')} pairs** that could clash. ${{ 1: 'You remember every one of your lines.', 2: 'Still a matter of minutes.', 5: 'Somebody asks: what did you want to do here?', 10: 'Now it’s an afternoon.', 21: 'And nobody remembers why a line from the first week looks like that.' }[d]}`,
          (d) =>
            columns([1, 2, 5, 10, 21].map((x) => `${x === d ? 'Day ' : ''}${x}:${x * x * 9}`).join('|')),
        ),
      ),
      page(
        'Once a day, at least',
        `If something hurts, do it more often. It sounds like bad advice, but here it works: a merge after one day is boring, and boring is what we want.

That was the original meaning of continuous integration, in the late nineties, before there were robots for it: everybody brings their work to the [[main line]] at least once a day. Today, many people say “we have CI” and mean a server that runs tests on branches. If those branches live for three weeks, nothing gets integrated.`,
        compare(
          'Three weeks=One merge, and everybody holds their breath.',
          'One day=Many merges that nobody talks about.',
          trunk('main:0,6!|a:0>1,2,3,4,5>6'),
          trunk('main:0,2+,4+,6+|a:0>1>2|b:2>3>4|c:4>5>6'),
        ),
      ),
    ],
    [
      page(
        'But mine takes two weeks',
        `Some things really do take that long. A new payment page isn’t done by tonight. That doesn’t mean the branch has to live until then.

You can bring in a feature that isn’t finished, as long as nobody can see it. It’s a little like a cabin that hangs on the cable with its door locked. Cutting work into such pieces takes practice, and it’s probably the most useful skill in this course.`,
        story(
          'First the ground=A new column, a function that nobody calls yet. It changes nothing for the guests, so it can go in today.|Then the inside=The new page exists, but there’s no link to it. A switch keeps it off.|Then the door=Turn the switch on. That’s one line, and it can be turned off just as quickly.',
        ),
      ),
    ],
  ),
  1935: lesson(
    [
      page(
        'Emre renames, Jonna adds',
        `Emre thinks that \`price\` is a bad name, because there’ll soon be prices for food. So it becomes \`fare\`, in all places where it’s used. All tests are green.

On the same afternoon, Jonna writes tickets for groups. The new function calls \`price\`, of course, because that’s its name in Jonna’s copy. All tests are green here, too.

Both bring in their work. There’s no conflict, since they changed different files. And the ticket office is broken.`,
        trunk(
          'main:0,1,4+=rename,6!=groups|fare:1>2,3+>4|groups:1>2,3,5+>6',
          'Two branches with green tests, and a red main line',
        ),
      ),
      page(
        'Git compares lines, not meaning',
        `Why didn’t Git say anything? Because it did its job. It looks for lines that both have touched, and there were none. What the lines mean isn’t its business.

This is called a [[semantic conflict]]. Each half makes sense, and together they don’t. You can’t see it in either of the two changes, no matter how carefully you read them.`,
        compare(
          'Emre’s change=In `fares.py`, green',
          'Jonna’s change=In `groups.py`, green',
          code('-def price(age):\n+def fare(age):', [1]),
          code('+for age in ages:\n+  sum += price(age)', [1]),
        ),
      ),
    ],
    [
      page(
        'What exactly was tested?',
        `When a green tick appears next to a change, ask one question: green together with what? The answer depends on how your robot was set up, and the tick looks the same every time.`,
        choose(
          'the branch alone|the branch plus this morning’s main|the branch plus main right now',
          [
            'If the robot has tested {}, the tick says that Jonna’s copy works on its own. That’s nice for Jonna, but nobody will ever use this copy.',
            'If the robot has tested {}, that’s better. GitHub does this for a [[pull request]]. But Emre’s rename came in after lunch, so the tick is about a main line that’s gone.',
            'If the robot has tested {}, you know what you want to know. It’s the only test that tells you what the guests will get.',
          ],
          (i) =>
            [
              trunk('main:0,1|groups:1>2,3+'),
              trunk('main:0,1,4|groups:1>2,3+>4'),
              trunk('main:0,1,3=rename,5!|groups:1>2,4!>5'),
            ][i],
        ),
      ),
      page(
        'Three ways to close the gap',
        `The gap between “tested” and “merged” is where semantic conflicts live. You can’t avoid it completely, but you can make it small or notice it quickly.

The first way is the least you should do, and it costs nothing but a line in a file. The other two cost time, and you’ll meet them again in unit 3.`,
        parts(
          'row',
          'Test main again=After each merge, the robot runs once more. Mistakes still get in, but you know it after a few minutes.|Bring your branch up to date=Nobody may merge without the newest main. With many people, everybody waits for everybody.|Stand in line=A queue tests each change on top of those in front of it.',
        ),
      ),
    ],
    [
      page(
        'The main line belongs to everybody',
        `A branch is your own business. You can leave it broken over the weekend, and nobody will mind. The main line is different, because everybody starts from there. If it’s broken, every new branch is broken from its first minute.

So there’s one rule that comes before all others: the main line works. Always. Everything else in this unit follows from it, the tests after each merge, the quick way back, and the search for the change that did it.`,
        jobs(
          'main!|your branch!:<main|Emre’s branch!:<main|the next one!:<main',
          'Whoever starts here takes the mistake along',
        ),
      ),
    ],
  ),
  1936: lesson(
    [
      page(
        'Someone who never forgets',
        `After the thing with the group tickets, Wim says: “Then somebody has to run the tests after every change. Always. Even at night.” Everybody looks at the floor.

That’s a job for a machine. It isn’t a clever one. It waits until somebody has pushed something, and then it does five things that you could do yourself. What makes it valuable is that it does them every time.`,
        steps(
          'Notice a push|Fetch the code|Set up what it needs|Run the tests|Tell everybody how it went',
        ),
      ),
      page(
        'A recipe in a text file',
        `The robot needs instructions, and they live in your repository, next to the code. On GitHub, it’s a file in the folder \`.github/workflows\`, written in [[YAML]]. Walk through this one from top to bottom.`,
        walk(
          'name=What you’ll see in the list of runs. Choose any name you like.|on=The event that starts it. Here, every push does.|jobs=One or more jobs. This one is called `test`.|runs-on=What kind of machine you’d like. You get a new one each time.|uses=A step that somebody else has written. This one fetches your code.|run=A step of your own: a command, just as you’d type it.',
          (i) =>
            code(
              `name: CI
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: pip install pytest
      - run: pytest`,
              [[0], [1], [2, 3], [4], [6], [7, 8]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Why the recipe lives with the code',
        `You could also click everything together on a website. People used to do that, and it had a catch: nobody knew who had changed what, and last year’s version needed last year’s clicks.

As a file, the recipe has a history like everything else. You can read it, discuss it, and undo it. And if a change needs a new tool for its tests, both arrive together. The names differ from place to place, but you’ll recognize the idea everywhere.`,
        table(
          'Service,Where the recipe lives,Who runs it/GitHub Actions,the folder .github,a runner/GitLab CI,the file .gitlab-ci.yml,a runner/Jenkins,the file Jenkinsfile,an agent/CircleCI,the folder .circleci,an executor',
        ),
      ),
      page(
        'How to read a run',
        `Each time the robot works, it leaves a report, called a [[run]]. In this course, you’ll see such reports constantly, because the editor on the next page has a small pipeline of its own. The files are real, and so is what \`pytest\` and \`git\` do with them. Only the clock is a little faster.

Red means: something in here ended badly. Open the first red step, not the last one. What comes after is usually just an echo.`,
        parts(
          'stack',
          'The run=One push, one run. It gets a number: CI #7.|A job=A machine of its own. Several jobs work side by side.|A step=One line of the recipe. The next one only starts if this one went well.|The log=Everything that the command has printed. The truth is in there.',
        ),
      ),
    ],
    [
      page(
        'Before the kettle boils',
        `Who else could tell you about a mistake? A colleague who reads your code, probably tomorrow. Or a guest who stands in front of a closed ticket window. They all find the same mistake. What’s different is how much of it you still remember.

After three minutes, the code is still in your head. After a day, you have to think yourself back into it, and after two weeks it might as well have been written by somebody else.`,
        lengths(
          'The robot:3|A colleague, tomorrow:960|A guest, on Saturday:4320',
          'min',
          'Until you hear about your mistake (typical, made up for this example)',
        ),
      ),
    ],
  ),
  1937: lesson(
    [
      page(
        'The number nobody sees',
        `How does the robot know that the tests have failed? It can’t read. Red letters on the screen mean nothing to it.

Every program leaves a number when it ends, between 0 and 255. It’s called the [[exit code]]. Zero means: everything’s fine. Any other number means trouble. In a shell, you can ask for the last one with \`$?\`, and that’s the only thing the robot looks at.`,
        term(
          '~/lift',
          `$ pytest -q
2 passed in 0.01s
$ echo $?
0
$ ls attic
! ls: cannot access 'attic': No such file or directory
$ echo $?
2`,
          [3, 7],
        ),
      ),
      page(
        'Numbers worth recognizing',
        `Why is zero the good one? Because there’s only one way in which something can go well, and there are many ways in which it can go wrong. So all other numbers are free for reasons.

Every program chooses its own, but a few of them you’ll meet again and again in red logs. If you know them, you save yourself half of the reading.`,
        table(
          'Code,What it usually means/0,Fine/1,The program ran and says no. With pytest: a test failed/2,Used the wrong way. With pytest: a test file couldn’t be loaded/5,With pytest: no tests found/126,Found but not allowed to run/127,Command not found/137,Killed. Often there was no memory left/143,Asked to stop',
        ),
      ),
    ],
    [
      page(
        'The pipe that swallows mistakes',
        `Somebody wants to keep the output of the tests and writes \`pytest | tee log.txt\`. It’s a good idea, and it makes every test pass forever. A pipe has several programs, but it only passes on the number of the last one. And \`tee\` always succeeds at copying text.

Try it with something smaller. The word isn’t in the file, so \`grep\` fails.`,
        shell(
          `# grep finds nothing, so it ends with 1. sort is happy.
# change this line to: set -o pipefail
grep storm days.txt | sort
echo "the pipe says $?"`,
          'Make the pipe report the failure.',
          '# change this line to: set -o pipefail ~> set -o pipefail',
          'the pipe says 1',
          'days.txt=calm\\nsunny\\nfoggy',
        ),
      ),
      page(
        'When red should be green',
        `Sometimes a command fails and that’s all right. For this, there are ways to look the other way. Each has its place, and each one can also hide a fire.`,
        choose(
          '`¦¦ true`|`if: always()`|`continue-on-error`',
          [
            'With {}, a line never fails. That’s fine for deleting a file that may not be there. Behind a test, it’s a lie.',
            'With {}, a step runs even though something before it went wrong. The job still turns red. It’s made for cleaning up.',
            'With {}, a step may fail, and the job stays green. Good for an experiment that you look at yourself. Put a date next to it, or it’ll stay for years.',
          ],
          (i) =>
            code(
              [
                'rm old.log || true',
                '- name: Switch off the practice cable\n  if: always()\n  run: ./stop.sh',
                '- name: Try the next Python\n  continue-on-error: true\n  run: ./test-next.sh',
              ][i],
              [i ? 1 : 0],
            ),
        ),
      ),
    ],
    [
      page(
        'Has it ever been red?',
        `A check that can’t fail is worse than none, because it makes you feel safe. There’s a simple test for tests: break something on purpose and watch. If the pipeline stays green, you’ve just found out something important on a quiet Tuesday, and not from a guest.

Do it once for every new check. It takes two minutes.`,
        cheat(
          'If a step is green but shouldn’t be',
          'Is there a pipe? Use `shell: bash` or `set -o pipefail`|Is there `¦¦ true` or `; exit 0`? Take it out|Are there several lines? `-e` stops at the first failure|“collected 0 items”? The tests weren’t found|Does it say continue-on-error? Then it’s allowed to fail',
        ),
      ),
    ],
  ),
  1938: lesson(
    [
      page(
        'Nobody gets past',
        `Tuesday, ten o’clock. Emre has merged something, and the main line is red. At first, nobody worries much. Emre is already looking for it, it can’t be a big thing.

At half past ten, Jonna wants to bring in a finished change. Is it the reason why the tests are red, or is that still Emre’s mistake? Nobody can tell. So Jonna waits. Then a third person waits, and a fourth.

A cable car has one cable. If it stops, all the cabins hang still, including those with nothing wrong inside.`,
        ride(
          'Valley|Middle|Summit',
          '0.12 blue Jonna|0.38 blue Ada|0.66 coral Emre!',
          'One broken cabin, and everybody hangs in the air',
        ),
      ),
      page(
        'Anyone may pull the cord',
        `In Toyota’s car factories, a cord ran along the assembly line. Whoever saw a problem pulled it, no matter how new they were at the company. A light came on, somebody came to help, and if they couldn’t solve it at once, the line stopped.

That sounds expensive, and it was meant to be. A line that keeps running with a mistake makes a hundred cars with the same mistake.

A red main line is this cord. It doesn’t mean that somebody has failed. It means: we fix this first, before we build something on top of it.`,
        walk(
          'Notice=The robot turns red a few minutes after the merge.|Stop=Nobody adds anything that isn’t about the repair.|Repair=The quickest way back to green, whatever it is.|Think=Now there’s time to ask why it happened, and the others can go on.',
          (i) =>
            trunk(
              [
                'main:0+,1+,2!=Emre',
                'main:0+,1+,2!=Emre|yours:1>2,3?=wait',
                'main:0+,1+,2!=Emre,3+=back|yours:1>2,3?=wait',
                'main:0+,1+,2!=Emre,3+=back,5+|yours:1>2,3,4>5|Emre:3>4,5?',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Back first, then think',
        `The quickest way back is almost never the repair. You don’t know how long the search will take, but you know exactly what the code looked like when it still worked.

\`git revert\` writes a new change that does the opposite of the old one. Nothing gets lost: Emre’s work is still in the history, and it can come back tomorrow, together with the missing piece.`,
        flip(
          'Emre’s change=Commit 8c1f: the cable may run in more wind. The tests are red.',
          'The way back=Commit b27e takes out what 8c1f put in. The tests are green, and four minutes have passed.',
          code('-MAX_WIND = 60\n+MAX_WIND = 90', [1]),
          code('-MAX_WIND = 90\n+MAX_WIND = 60', [1]),
        ),
      ),
      page(
        'Isn’t that a bit rude?',
        `Taking back somebody’s work feels unfriendly, and so people wait and hope. That’s probably the most common reason why a main line stays red for hours.

It helps to make a rule before it happens. A common one is ten minutes: if it isn’t green again by then, the change goes back, no matter whose it is. Then it’s not a judgment about Emre. It’s just the rule, and next week it will be your turn.`,
        talk(
          'Jonna: Your change has turned main red. Shall I take it back?|Emre: Give me five minutes, I think I’ve got it.|Jonna: Sure. At 10:20 I’ll press the button.|Emre: Press it. I’ll bring it back after lunch, with a test.',
        ),
      ),
    ],
    [
      page(
        'Red until further notice',
        `There’s a quieter way to lose the main line. A test fails now and then, somebody says “that one is always red”, and everybody nods.

From then on, the light is worth nothing. When a real mistake arrives, it’s red, just like yesterday. So take care of it the same day: fix the test, or throw it out. A small set of tests that everybody believes beats a large one that everybody ignores.`,
        cheat(
          'When main turns red',
          'First minute: Say that you’re looking at it|Until minute ten: Fix it, if you already know how|After that: Revert, no matter whose change it is|Meanwhile: Nobody merges anything else|Afterward: Add the test that would have caught it',
        ),
      ),
    ],
  ),
  1939: lesson(
    [
      page(
        'It worked on Monday',
        `Friday. A guest complains that the app says 17:00 for the last cabin, in the middle of July. On Monday, it was right. Since then, 64 changes have come in, and not one of them looks suspicious.

You could go back one by one: take out the last change, look, take out the next one, look. If you’re unlucky, that’s 64 rounds. There’s a much better way, and you already know it from looking up a word in a dictionary.`,
        trunk(
          'main:0+=Monday,1?,2?,3?,4?,5?,6?,7?,8!=Friday',
          'Something happened in between. Where would you look first?',
        ),
      ),
      page(
        'Half, and half again',
        `Look in the middle. If the last cabin is right there, the mistake came later, and half of the changes are innocent. If it’s wrong, it came earlier, and the other half is innocent. Either way, one question gets rid of half of the suspects.`,
        dial(
          'Changes',
          '8|*64|1000|1000000',
          (n) =>
            `For {} changes, you need at most **${tests(n)} tests**. ${{ 8: 'One by one, it could be 8.', 64: 'One by one, you’d still be sitting there on Sunday.', 1000: 'Sixteen times as many changes, and four tests more.', 1000000: 'A million! The Linux kernel has more than that, and this is how people search it.' }[n]}`,
          (n) =>
            columns(
              Array.from(
                { length: Math.min(7, tests(n) + 1) },
                (_, i) => `${i}:${Math.ceil(n / 2 ** i)}`,
              ).join('|'),
              '',
              'Suspects left after each test',
            ),
        ),
      ),
    ],
    [
      page(
        'What the trick needs',
        `This search is called a [[bisection]], and it has two conditions.

First, you need a test that can answer yes or no, at any point in the past. Second, every change in between has to be complete. If half of them don’t even start, you stand in the middle and learn nothing.

And then there’s a hidden third one. Bisection finds the change, not the line. With a change of twenty lines, you’re done. With one of three thousand lines, the search has only just begun.`,
        compare(
          'Small changes=The culprit has 20 lines. You see it at once.',
          'One big change=The culprit has 3,000 lines. Good luck.',
          strip('20|20|20|20|20|20|20|20', [3]),
          strip('3,000', [0]),
        ),
      ),
      page(
        'Let Git do the counting',
        `You don’t have to keep a list. Git remembers what you’ve already tried and always jumps to the middle of the rest.`,
        walk(
          'Start=Tell Git where it’s broken and where it still worked.|Look=Git takes you to the middle. Run your test there.|Answer=Say `good` or `bad`, and it jumps again.|Found=After a few rounds, only one change is left. Now you know who to ask, or what to revert.|Or let it run=If a command can answer, Git doesn’t need you. An exit code of 0 means good.',
          (i) =>
            term(
              '~/lift',
              [
                '$ git bisect start HEAD v1.4\nBisecting: 31 revisions left to test after this',
                '$ python3 -c "from cable import last_cabin; print(last_cabin(7))"\n19:30',
                '$ git bisect good\nBisecting: 15 revisions left to test after this',
                '5f0c2a1 is the first bad commit\n    New signs for the summit',
                '$ git bisect run pytest -q',
              ][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Better still: no search at all',
        `Bisection is a wonderful tool, and it’s nicer not to need it. If the robot tests every single change, there’s only ever one suspect: the one that has just come in.

Look at what the size of a release does to the search. That’s a good part of the reason why small cabins are worth it.`,
        lengths(
          'Two changes per release:1|Eight changes:3|Sixty-four changes:6|A thousand changes:10',
          'tests',
          'Tests until you know which change it was',
        ),
      ),
    ],
  ),
  1940: lesson(
    [
      page(
        'Everything on one page',
        `Let’s look back from the middle station. The note next to the phone has become a script. Branches live for a day. The robot tests every change, before and after the merge. If the main line turns red, the change goes back.

None of these ideas is complicated, and each one makes the next one easier. That’s also why it’s hard to start with just one of them. Tests without a robot get forgotten, and a robot without tests has nothing to do.`,
        branch('Is main green?{yes~Bring in your change;no~Ten minutes?{fixed~Go on;not yet~Revert}}'),
      ),
      page(
        'What does one ride cost?',
        `Why did Wim want only one release per month? It wasn’t stubbornness. A ride cost ninety minutes of handwork, so it made sense to fill the cabin first. The price of a ride decides how often people go.`,
        dial(
          'Minutes of work per release',
          '3|15|*90|480',
          (m) =>
            `If a release costs {} minutes, a daily one takes **${{ 3: 'an hour', 15: '5 hours', 90: '30 hours', 480: '160 hours' }[m]} per month**. ${{ 3: 'Nobody thinks about it anymore. You just do it.', 15: 'It’s all right, but you’ll skip it on a busy day.', 90: 'Most of a week, only for getting things up the hill. So people wait and collect.', 480: 'That’s somebody’s whole job. So it happens four times a year, and everybody is afraid of it.' }[m]}`,
          (m) =>
            columns(
              [3, 15, 90, 480].map((x) => `${x} min:${x / 3}`).join('|'),
              ' h',
              'Hours per month, with 20 releases',
            ),
        ),
      ),
    ],
    [
      page(
        'A wheel that turns in both directions',
        `Small changes are easy to test. What’s easy to test goes up quickly. What goes up quickly can be taken back quickly, so nobody is afraid, and so the next change is small again.

It works the other way around as well. A bad release makes people careful. They add a meeting, the next release comes later, it’s larger, and it goes wrong more often. If your team is on that side, look for the cheapest place to stop the wheel. It’s usually the length of the branches.`,
        loop('Small change|Quick test|Up it goes|Easy to take back|No fear'),
      ),
      page(
        'What would you do first?',
        `Imagine that you start at a company with one release per month, no tests, and branches that are weeks old. Where do you begin? This order has worked for many teams, because every step pays off by itself.`,
        walk(
          'Week 1=Turn the release into one command. Nothing else changes, but you’ll stop being afraid of it.|Week 2=Let a robot run this command, and one single test: does the app start?|Week 3=Agree that main has to be green, and that anybody may revert.|Month 2=Add a test for every mistake that a guest has found. Not for everything, only for those.|Month 3=Halve the size of the changes. By now, it will feel natural.',
          (i) =>
            [
              code('./release.sh', [0]),
              jobs('does it start?+:20 s'),
              trunk('main:0+,1+,2!,3+=revert,4+'),
              columns('Tests:12|Mistakes found twice:0'),
              strip('small|small|small|small|small', [4]),
            ][i],
        ),
      ),
    ],
    [
      page(
        'Take this along',
        `You’ve now seen why people do all this. The next unit shows how: we’ll take the recipe file apart and build one that’s quick, clean, and does only what’s needed.

If you only remember one sentence, take this one: it isn’t about being fast. It’s about finding out quickly, and being able to go back.`,
        cheat(
          'Small cabins, often',
          'Release by hand? 0.97 to the power of 11|Branch: A day, not a sprint|Green twice: Before the merge and after it|Exit code: 0 is fine, everything else is trouble|main is red? Ten minutes, then revert|Which change was it? Half, and half again',
        ),
      ),
    ],
  ),
}
