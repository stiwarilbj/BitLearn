import {
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  jobs,
  lengths,
  lesson,
  links,
  page,
  parts,
  race,
  ride,
  runs,
  shifts,
  story,
  table,
  talk,
  term,
  tiles,
  trunk,
  waffle,
  walk,
} from '../../read/model.ts'

export default {
  1949: lesson(
    [
      page(
        'What does this gate know?',
        `The robot runs your tests. But a gate is only as good as the questions it asks, and “does the app work?” is a hard one. You can ask it on three levels.

A small test calls one function and looks at the answer. A middle one takes a few parts together, for example the ticket shop and its database. A big one opens the finished app in a real browser and clicks through it like a guest.`,
        table(
          'Kind,What it asks,One run,Red means/small,Is a child’s ticket half price?,30 ms,it’s this function/middle,Does the shop save the ticket?,3 s,one of these three parts/big,Can a guest buy a ticket?,20 s,something somewhere',
        ),
      ),
      page(
        'Why not only big ones?',
        `The big test is the most honest one, since it sees what a guest sees. So why not write 300 of those and be done?`,
        dial(
          'Big tests',
          '10|50|*150|300',
          (n) =>
            `With {} clicks through the app at 20 seconds each, one run takes **${n * 20 < 600 ? 'about ' + Math.round((n * 20) / 60) : Math.round((n * 20) / 60)} minutes**. The same number of small tests: ${n * 0.03 < 1 ? 'less than a second' : Math.round(n * 0.03) + ' seconds'}. ${n >= 150 ? 'You’d wait for the robot longer than for the cable car.' : 'That still works.'}`,
          (n) =>
            columns(`Big:${Math.round((n * 20) / 60)}|Small:${+((n * 0.03) / 60).toFixed(1)}`, 'min'),
        ),
      ),
    ],
    [
      page(
        'A pyramid, with good reason',
        `In 2009, Mike Cohn drew the answer as a pyramid: many small tests at the bottom, fewer in the middle, a handful at the top. A common first guess is 70, 20 and 10 percent.

The numbers aren’t the point. The point is where a mistake gets stuck. If a small test catches it, you know the line. If only the big one does, you know that it’s raining, but not where the roof leaks.

So whenever a big test finds something, ask: could a smaller one have found it? If yes, write that one, too.`,
        lengths('Small:70|Middle:20|Big:10', '%', 'A first guess, not a law'),
      ),
      page(
        'The same bug, seen from three floors',
        `Somebody has changed one number: children pay half until they’re 6, not until they’re 16. This is what each of the tests tells you about it.`,
        walk(
          'From the top=The page is wrong. You begin with the browser, the shop, the prices, the database.|From the middle=The bill is wrong. The page is innocent, and there are three parts left.|From below=There it is: `fare(10)` should be 12. That’s a repair of one minute.',
          (i) =>
            code(
              [
                'test_buy_a_ticket\nE  the button “Pay €12” wasn’t there after 30 s',
                'test_family_bill\nE  assert 96 == 72',
                'test_child_pays_half\nE  assert 24 == 12\nE   +  where 24 = fare(10)',
              ][i],
              [[1], [1], [1, 2]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What each floor can’t see',
        `Small tests have a blind spot of their own. Two parts can be perfect, each on its own, and still not fit together. One sends the price in euros, the other one expects cents. Both have green tests.

Then there are mistakes that only exist in the finished thing: a button that works, but a banner covers it. For these, you need a few big tests. Take the ways that would hurt most if they were closed: opening the app, buying a ticket, seeing that the cable has stopped.`,
        tiles(
          ':filter: Inside one part=A wrong border, a wrong sign, an empty list. A small test is enough.|:swap: Between two parts=Euros and cents, an old address, a missing column. It takes both of them.|:home: Only in the whole=A covered button, a font that never loads. Somebody has to look at the page.',
        ),
      ),
    ],
  ),
  1950: lesson(
    [
      page(
        'Twenty minutes for a comma',
        `Emre has forgotten a comma. The robot fetches the code, builds the app, starts a browser and clicks through 40 pages. After twenty minutes, the last step looks at the style of the code and says: line 12, there’s a comma missing.

It could have said that after three seconds. Nobody would check the tickets at the summit, after everybody has already ridden up. You check them at the bottom, at the turnstile.`,
        shifts(
          'Ran like this:0-14 clicks;14-18 tests;18-18.6!|Could have been:0-0.6!',
          'min',
          '',
          'The same mistake, found by the same check',
        ),
      ),
      page(
        'Two numbers decide the order',
        `For each check, ask two things: how long does it take, and how often does it stop something? Quick checks that stop a lot belong in front.`,
        walk(
          'Style=20 seconds, and it stops 20 of 100. That’s one minute and a half for each catch. First place.|Types=30 seconds for 15 of 100. A bit more than three minutes each.|Small tests=Two minutes for 35 of 100. Nearly six minutes each, and still a bargain.|Browser=A quarter of an hour for 25 of 100. That’s 56 minutes for each catch. Last place, but still worth it.',
          (i) =>
            columns(
              'Style:1.5|Types:3.3|Tests:5.7|Browser:56'
                .split('|')
                .slice(0, i + 1)
                .join('|'),
              'min',
              'Machine time for each broken change that turns back',
            ),
        ),
      ),
    ],
    [
      page(
        'What does a check like that look for?',
        `The style check doesn’t run your code. It only reads it, like a proofreader, so it’s done in a blink. Such a tool is called a [[linter]]. The one that most Python projects use today is \`ruff\`.

It finds more than commas: a variable that nobody uses, a name that doesn’t exist, a comparison that’s always true. Those are small things, and often they’re the smoke above a real fire.

Another tool, the formatter, sets the spaces and line breaks. Let it decide, and nobody has to discuss them in a review anymore.`,
        term(
          '~/lift',
          '$ ruff check .\nF401 [*] `os` imported but unused\n --> cable.py:1:8\nF821 Undefined name `prise`\n --> cable.py:9:12\nFound 2 errors.',
          [0],
        ),
      ),
      page(
        'In a row, or all at once?',
        `You could also start all checks at the same time, each on its own machine. Then you don’t need an order. But you pay for it in another way.`,
        flip(
          'One after another=A broken change stops early and costs little. A good one has to go through all of them, one by one.',
          'All at once=The answer arrives as soon as the slowest is done, and you see all the mistakes together. The machines always run, even if the first one has already said no.',
          jobs('style!|tests-<style|browser-<tests', 'One machine, 20 seconds'),
          jobs('style!|tests+|browser+', 'Three machines, 14 minutes'),
        ),
      ),
    ],
    [
      page(
        'What most teams do',
        `They mix the two. The quick checks form the first gate, all side by side, and take a minute. Only when they’re green do the expensive ones start, again side by side.

And the very first gate stands even earlier, on Jonna’s laptop. Git can run a command before each commit, a so-called [[hook]]. Three seconds of \`ruff\` there save a whole trip to the robot. But don’t rely on it: a hook can be skipped, and the new colleague hasn’t installed it. The robot has to ask again.`,
        jobs(
          'style+:20 s|types+:30 s|small tests+:2 min|browser~:14 min<style,types,small tests|database~:6 min<style,types,small tests|send it up?<browser,database',
          'First the quick ones, then the others',
        ),
      ),
    ],
  ),
  1951: lesson(
    [
      page(
        'Press it again',
        `Monday morning, a red light. Jonna has only changed a color. The failed test is about the last cabin, and it has nothing to do with colors. So Jonna presses “Re-run”, without changing anything. Now it’s green.

Everybody in the team knows this test. “Oh, that one. Just press it again.” A test that gives two answers to the same question is called [[flaky|flaky test]]. It’s more dangerous than it looks.`,
        runs('Test:ok ok ! ok ok ok ! ok|Code:A A A A A A A A', [2, 6], true),
      ),
      page(
        'A little of it is a lot',
        `Each of your tests is right 999 times out of 1,000. That’s an excellent test, isn’t it? But a run asks all of them, and one wrong answer is enough to turn it red.`,
        dial(
          'Tests',
          '10|100|*500|2000',
          (n) => {
            const p = Math.round((1 - 0.999 ** n) * 100)
            return `With {} tests of this kind, **${p} of 100** runs are red for no reason. ${p < 5 ? 'You’d hardly notice.' : p < 20 ? 'One in ten. People begin to press the button without looking.' : p < 50 ? 'Two in five. Nobody believes the light anymore.' : 'Now it’s more often wrong than right.'}`
          },
          (n) => {
            const p = Math.round((1 - 0.999 ** n) * 100)
            return waffle(`Red for no reason:${p}|Honest:${100 - p}`)
          },
        ),
      ),
    ],
    [
      page(
        'Where the moods come from',
        `Computers don’t have moods. If a test changes its mind, it depends on something that you haven’t noticed.

Usually it’s one of these four. Google once counted its own tests, and almost 16 percent of them were flaky to some degree. So it isn’t a sign of bad work. It happens to everybody who has many tests.`,
        tiles(
          ':calendar: Time=It asks for today’s date, and it fails on the last evening of the month.|Waiting=It waits two seconds for the page. On a busy machine, the page needs three.|:copy: Leftovers=It only works after another test has run, because that one leaves something lying around.|The world=It calls a real weather service, and that one has a bad day.',
        ),
      ),
      page(
        'Is it the test, or the app?',
        `Here’s the uncomfortable part. Sometimes the test is fine, and the app itself has moods. Two guests take the last free seat in the same second, and once in fifty times, both get it.`,
        flip(
          'The test is moody=It waited two seconds, and that was too short. The app is all right. Let the test wait for the page and not for the clock.',
          'The app is moody=The test is right, and it has found something that will happen on a busy Saturday. If you press the button again, you throw away the only hint.',
          code('time.sleep(2)\nassert page.has("Tickets")', [0]),
          code('buy("seat 12", "Ada")\nbuy("seat 12", "Noor")\nassert sold("seat 12") == 1', [2]),
        ),
      ),
    ],
    [
      page(
        'What to do on the same day',
        `Pressing the button again is a way to keep going, not a repair. And a rule that does it automatically, up to three times, hides exactly those mistakes that only show up once in a while.

A better way is a bench. A moody test goes there on the same day: it still runs, but it can’t stop anybody. It gets a name next to it and a date. If nobody has repaired it by then, it’s deleted. That sounds hard, but a test that nobody believes doesn’t protect anything.`,
        cheat(
          'A moody test',
          'Proof: Same commit, two different answers|Today: Put it on the bench, so that the light is honest again|A name: Somebody who takes care of it|A date: Two weeks, then repair or delete|Before that: Make sure that it’s not the app',
        ),
      ),
    ],
  ),
  1952: lesson(
    [
      page(
        'One hundred percent',
        `On the wall of the valley station, there’s a new poster: “100% of our code is tested!” The next day, a family of four goes up for nothing. The price was zero, and all the tests were green.

How can that be? The number on the poster is called [[coverage|code coverage]]. It says how many lines have run during the tests. It doesn’t say whether anybody has looked at the result.`,
        code(
          'def test_prices():\n    fare(3, 1)\n    fare(10, 1)\n    fare(40, 12)',
          [1, 2, 3],
          'Every line of the function runs. Nothing is compared',
        ),
      ),
      page(
        'What the number is good for',
        `Coverage is honest in one direction only. A line that never ran is certainly untested. A line that did run may be tested, or not.`,
        parts(
          'stack',
          '0%=Nobody has ever run this file in a test. Now you know where to look first.|60%=Google calls this acceptable. The rest may be fine, but you’re taking it on trust.|75%=Commendable, in the same guide. Look at which quarter is missing: the error messages?|90%=Exemplary. From here on, each further percent costs more and tells you less.|100%=Either very careful people, or very empty tests. The number can’t tell you which.',
        ),
      ),
    ],
    [
      page(
        'Break it on purpose',
        `There’s a better question than “did this line run?”. It is: if this line were wrong, would anybody notice?

You can try it out. Change one spot in the program: make a \`<\` into a \`<=\`, or a 12 into a 13. Then run the tests. If one turns red, good. If all of them stay green, you’ve found a hole.

A tool can do this hundreds of times. Such a changed program is called a mutant, and the whole thing [[mutation testing]].`,
        code(
          ' def fare(age, guests):\n-    if age < 6:\n+    if age <= 6:\n         return 0\n\n 24 passed',
          [2, 5],
          'Somebody aged 6 now rides for free, and all tests are green',
        ),
      ),
      page(
        'Mistakes live at the borders',
        `Which tests catch the most mutants? Not the ones with ordinary guests. A guest of 40 is an adult under nearly any rule. It gets interesting right where one rule ends and the next begins.`,
        walk(
          '3 years=Free. It would also be free if somebody wrote `<= 6` or `< 7`. The test doesn’t notice.|5 years=Free as well. A little closer to the border, but still inside.|6 years=The first one that pays. If the border moves by one, this test turns red.|7 years=Pays half, whether the border is at 6 or 7. Too far away again.',
          (i) =>
            table(
              [
                'Rule,3 years/age < 6,free/age <= 6,free',
                'Rule,5 years/age < 6,free/age <= 6,free',
                'Rule,6 years/age < 6,€12/age <= 6,free!!',
                'Rule,7 years/age < 6,€12/age <= 6,€12',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When a number becomes a goal',
        `“From now on, everything needs 90%.” It’s meant well. But people are clever, and on Friday afternoon the quickest way to 90% is a test that calls everything and checks nothing.

A gentler rule works better: new and changed lines should be covered, and the number of the whole project must not go down. In the review, a person looks at whether the tests ask something.

Google goes one step further. For the lines that a change has touched, it shows surviving mutants right in the review. “If I turn this around, nobody notices. Is that what you want?”`,
        compare(
          'A goal for everything=90% by summer. The old code gets empty tests, because that’s the easiest.',
          'A rule for what’s new=Whoever touches a line, leaves a test behind. The number rises on its own.',
          columns('May:62|June:75|July:90', '%', 'Mistakes found: the same'),
          columns('May:62|June:66|July:71', '%', 'Mistakes found: more'),
        ),
      ),
    ],
  ),
  1953: lesson(
    [
      page(
        'A pile and four pairs of hands',
        `The tests take 24 minutes, and all of them are needed. A quicker machine helps a bit. More machines help more: each one takes a part of the pile, and they all work at the same time. This is called [[sharding|shard]].

Four helpers should be done in six minutes. After the first try, it’s eleven. One of them has a file that takes eight minutes alone, and the other three are waiting.`,
        shifts(
          'Helper 1:0-1? ;1-7|Helper 2:0-1? ;1-5|Helper 3:0-1? ;1-11*|Helper 4:0-1? ;1-6',
          'min',
          '11 done',
          'The slowest one decides',
        ),
      ),
      page(
        'How do you share fairly?',
        `The same number of files for everybody isn’t the same amount of work. There are three common ways to split the pile.`,
        walk(
          'By name=The first quarter of the list goes to helper 1. Simple, and it depends on luck.|By last time=The robot writes down how long each file took, and builds equal piles from that. New files need a guess.|From one pile=Nobody gets anything in advance. Whoever is free takes the next file. It evens out by itself, but the helpers have to talk to each other.',
          (i) =>
            shifts(
              ['A:0-4|B:0-7|C:0-10*|D:0-3', 'A:0-6|B:0-6.5|C:0-6|D:0-5.5', 'A:0-6|B:0-6|C:0-7*|D:0-5'][
                i
              ],
              'min',
              '',
              '',
              10,
            ),
        ),
      ),
    ],
    [
      page(
        'The brick that won’t split',
        `However cleverly you share, the pile can’t be done faster than its longest file. With an eight-minute file in it, ten helpers finish after nine minutes, and so do a hundred.

So the first question isn’t “how many machines?”. It’s “what’s the longest one, and why?”. Often it’s forty small tests that somebody has put into one file over the years. Cut it into four, and suddenly the helpers are useful.`,
        compare(
          'Ten helpers, one big file=Nine minutes. Nine of them stand around.',
          'Six helpers, the file cut in four=Six minutes, and everybody has something to do.',
          columns('The slowest:9|The others:3.4', 'min'),
          columns('The slowest:6|The others:5.6', 'min'),
        ),
      ),
      page(
        'Every pair of hands wants a coffee first',
        `Each helper has to start a machine, fetch the code and install the tools before the first test runs. Let’s say that this takes a minute.`,
        dial(
          'Helpers',
          [1, 24, 6],
          (n) =>
            `With {} ${n === 1 ? 'helper' : 'helpers'}, you wait **${Math.ceil(24 / n) + 1} minutes** and pay for ${24 + n}. ${n < 3 ? 'There’s a lot to win.' : n < 9 ? 'A good place to be.' : n < 16 ? 'Twice the machines, and only a minute or two saved.' : 'Each one gets ready for a minute, to work for one or two.'}`,
          (n) => columns(`You wait:${Math.ceil(24 / n) + 1}|You pay for:${24 + n}`, 'min'),
        ),
      ),
    ],
    [
      page(
        'When they get in each other’s way',
        `Side by side, tests suddenly fail that have been green for years. Two of them write into the same table. Two use the same file name. One relies on another having run before, and that one is now with a different helper.

Those mistakes were always there, only nobody could see them. A test should bring what it needs, and clean up after itself. If you want to know whether yours do, run them in a random order once.`,
        story(
          'Alone=Test A makes the guest “Ada”. Test B counts the guests: one. Green for years.|Side by side=A and B run at the same time, in the same database. B sometimes counts one, sometimes none.|Each with its own=Every helper gets its own empty database. B makes its own guest, and counts that one.',
          (i) => table(['guests/Ada', 'guests/Ada?', 'helper 1,helper 2/Ada,Noor'][i]),
        ),
      ),
    ],
  ),
  1954: lesson(
    [
      page(
        'Two greens make a red',
        `You’ve met this one in unit 1. Jonna gives \`price()\` a new name, \`fare()\`, and changes all the places where it’s used. Emre builds a new page and calls \`price()\`. Both have tested their branch. Both are green.

They merge ten minutes apart, and the main line breaks. Neither of them has made a mistake. The tests only ever answered this question: does it work together with the main line of this morning?`,
        trunk(
          'main:0+,2+=Jonna,4!=Emre|Jonna:0>1+>2|Emre:0>1+,3+>4',
          'Each branch was tested against an older main line',
        ),
      ),
      page(
        'Always up to date?',
        `One rule would help: whoever wants to merge must first bring in the newest main line and test again. With three people, that’s a good rule. With thirty, it turns into a race.`,
        dial(
          'Changes per hour',
          [1, 12, 3],
          (n) =>
            `At {} changes per hour and 15 minutes of testing, ${n <= 3 ? '**everybody gets in**. After a merge, the others update and test again.' : `**${n - 4 < 1 ? 'it just about fits' : n - 4 + ' of them don’t get in'}**. Only one after the other can be up to date, and that’s four per hour.`}`,
          (n) => columns(`Want to get in:${n}|Can get in:4`, 'per hour'),
        ),
      ),
    ],
    [
      page(
        'A queue does the waiting',
        `So let a machine do it. You don’t press “Merge” anymore, you press “Add to queue” and go on working. This is called a [[merge queue]].

The queue takes the newest main line, puts your change on top, and tests exactly that: the state that main would be in afterward. If it’s green, the change goes in. If not, you get your ticket back, and main has never been broken.

The robot has to listen for it. On GitHub, the event is called \`merge_group\`.`,
        ride(
          'The queue:next, please|Test:on top of main|main:always green',
          '0.02 sun 4th|0.14 blue 3rd|0.5 violet 2nd|0.97 green 1st',
        ),
      ),
      page(
        'An optimistic queue',
        `One after another would be slow again. So the queue bets on success. It tests the second change on top of the first, before the first one is even done.`,
        walk(
          'All at once=Three machines: main with A. Main with A and B. Main with A, B and C.|If all are green=All three go in, one after the other, after the time of a single test run.|If B is red=A goes in. B is thrown out. C was tested together with B, so its answer is worth nothing.|Once more=C starts again, on top of main with A. That has cost one extra run.',
          (i) =>
            shifts(
              [
                'A:0-10|B:1-11|C:2-12',
                'A:0-10*|B:1-11*|C:2-12*',
                'A:0-10*|B:1-11!|C:2-11?',
                'A:0-10*|B:1-11!|C:2-11?;11-21*',
              ][i],
              'min',
              '',
              '',
              22,
            ),
        ),
      ),
    ],
    [
      page(
        'When do you need one?',
        `Not on the first day. A queue is one more machine that can get stuck, and with five merges a day, you’d hardly notice it.

It pays off when people start to stand around: when they press “Update branch” three times before they get in, or when main breaks every week although every branch was green. And a queue doesn’t like moods. If the tests are flaky, it throws out innocent changes, and everybody behind them starts over.`,
        table(
          'Merges per day,Test run,What’s enough/5,10 min,test main after each merge/20,10 min,branches must be up to date/60,15 min,a queue/300,20 min,a queue that tests several together',
        ),
      ),
    ],
  ),
  1955: lesson(
    [
      page(
        'The gate stands in a field',
        `The robot checks everything, quickly and honestly. And then, on a Friday, somebody types \`git push\` on the main line, right past it. There was no fence next to the gate.

The robot can only say what it has seen. Whether anybody has to listen is decided somewhere else: in the settings of the repository. GitHub calls them [[branch protection]] or rulesets, and the main idea is simple. Nobody gets into main except through a pull request, and only if certain checks are green.`,
        links(
          'git push to main|A pull request, red|A pull request, green',
          'closed|main',
          '0>0|1>0|2>1',
          'Who’s coming?|Where to?',
        ),
      ),
      page(
        'Five rules, five stories',
        `Each of these rules exists because something happened somewhere, once. Tap one to see which kind of evening it was made for.`,
        parts(
          'stack',
          'Only through a pull request=Someone was sure that it was only a typo.|These checks must be green=Someone saw the red light and thought: that one is always red.|One approval=Someone understood the code perfectly, and was the only one.|New commits need a new approval=Somebody approved the harmless version. The last commit came afterward.|No exceptions for administrators=The person with the most rights was also the most tired one.',
        ),
      ),
    ],
    [
      page(
        'The check that never comes',
        `In unit 2, you taught the robot to sleep if only texts have changed. Now you add the rule “the tests must be green”. Wim corrects a word in the README, and the pull request waits. And waits.

The rule says that there has to be a green answer from \`test\`. But the workflow was never started, so there’s no answer at all. GitHub doesn’t know that nothing will come.

The way out: always start the workflow, and decide inside of it whether there’s something to do. A job that is skipped by its own \`if\` counts as passed.`,
        table(
          'What happened,The check says,May it be merged?/the workflow didn’t start,“waiting for status”,no/the job was skipped by an if,“skipped”,yes/the job ran,green,yes/the job ran,red,no',
        ),
      ),
      page(
        'One name for all of them',
        `The list of required checks lives in the settings, far away from the recipe. If somebody renames a job, the rule waits for a check that doesn’t exist anymore. And who wants to enter all twelve names of a matrix?`,
        flip(
          'Twelve names in the settings=Every new version of Python means a trip to the settings. If you forget one, it isn’t checked.',
          'One job at the end=It waits for all the others and looks at their results. Only this one is required. But mind the `if: always()`: without it, the job is skipped when something fails, and “skipped” counts as passed.',
          code('test (3.13, ubuntu)\ntest (3.14, ubuntu)\ntest (3.13, windows)\n…', [3]),
          code(
            '  all-green:\n    needs: [style, test, browser]\n    if: always()\n    runs-on: ubuntu-latest',
            [2],
          ),
        ),
      ),
    ],
    [
      page(
        'A side door with a bell',
        `What if the app is down, and the robot is ill as well? Then somebody has to get in without it. There should be a way. But it should make a noise.

So give a few people the right to pass, let the repository write down each time that it’s used, and talk about it on the next day. If it happens once a quarter, it’s for emergencies. If it happens every week, the front door is too narrow, and no rule will fix that.`,
        branch(
          'Urgent repair?{robot works~Normal way, small change;robot is ill~Side door{during it~Somebody watches;the next day~Tests, review, a note}}',
        ),
      ),
    ],
  ),
  1956: lesson(
    [
      page(
        'Quick, honest, hard to avoid',
        `A gate has three virtues, and they pull at each other. If it’s thorough, it gets slow. If it’s slow, people look for a way around it. If it’s quick, it overlooks things.

You can’t have all three at the same spot. But you have more than one spot. What’s quick and honest stands in front of the merge. What’s slow comes right after it, or at night. And what has moods stands nowhere until it’s repaired.`,
        table(
          'Where,What belongs there,If it’s red/before the merge,quick and honest,the change stays outside/after the merge,slow and honest,revert within the hour/at night,very slow,a task for the morning/on the bench,moody,repair or delete',
        ),
      ),
      page(
        'What would the guests notice?',
        `You can’t test everything, and you don’t have to. Go through your app and ask of each part: what if this one is broken for an hour?`,
        choose(
          'The snow report|The price of a ticket|“The cable has stopped”',
          [
            'If {} is wrong, somebody takes the wrong skis. **A small test**, and that’s it.',
            'If {} is wrong, it costs money, and somebody will be angry. **Small tests at all borders**, and one big one that buys a ticket.',
            'If {} doesn’t show up, a hundred people stand in the cold. **All the floors**, and it stays in front of the merge even if it costs a minute.',
          ],
          (i) =>
            columns(
              ['Small:3|Middle:0|Big:0', 'Small:14|Middle:4|Big:1', 'Small:9|Middle:5|Big:3'][i],
              '',
              'Tests that are worth writing',
            ),
        ),
      ),
    ],
    [
      page(
        'Read your gate like a report',
        `Once a month, look at the gate itself. How long did people wait? How often was it red for no reason? How often did somebody use the side door? And above all: what did the guests find that the gate should have found?

These four numbers tell you which way to turn the screw. Without them, it only ever goes in one direction: after each accident, somebody adds a check. Nobody ever takes one away.`,
        table(
          'This month,Number,Fine?/waiting for the robot,9 min,yes/red for no reason,2 of 100,yes/side door used,1,yes/found by guests,7,no!!',
        ),
      ),
      page(
        'Did this check ever find anything?',
        `Take a check that has been running for a year. How often was it red, and how often was it right?`,
        flip(
          'The check for the license text=0 times red in 2,400 runs, and 40 seconds each time. That’s 27 hours of waiting for a promise that nobody has ever broken. Move it into the night.',
          'The test ride in the browser=61 times red, 58 times for good reason. Seven minutes per run. It stays.',
          columns('Red:0|Hours of waiting:27'),
          columns('Red for a reason:58|Red for nothing:3'),
        ),
      ),
    ],
    [
      page(
        'Unit 3 on one card',
        `You’ve built a gate that people believe. The robot asks small questions first, the pile is shared fairly, moody tests sit on the bench, and a queue keeps the main line green.

In the next unit, the cabin leaves the valley. One question will follow us all the way up: is what arrives at the summit really what we tested down here?`,
        cheat(
          'A gate people believe',
          'Floors: Many small tests, a few big ones|Order: What’s quick and stops a lot goes first|Moods: Same commit, two answers? On the bench|Coverage: Shows holes, not quality|Sharing: The longest file sets the limit|Rules: Only through the gate, for the boss as well',
        ),
      ),
    ],
  ),
}
