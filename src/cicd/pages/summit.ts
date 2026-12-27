import {
  anatomy,
  branch,
  cheat,
  choose,
  code,
  columns,
  compare,
  dial,
  flip,
  jobs,
  lesson,
  links,
  page,
  parts,
  race,
  ride,
  shifts,
  story,
  strip,
  table,
  talk,
  term,
  tiles,
  waffle,
  walk,
} from '../../read/model.ts'

export default {
  1973: lesson(
    [
      page(
        'Is it getting better?',
        `Half a year ago, Arven had one release a month. Now there’s a robot, a first cabin and a way back. Jonna says that everything’s better. Emre feels that things break more often. Wim just shrugs. Who’s right?

You could count lines of code or closed tickets, but people quickly learn to make such numbers look good. For more than ten years, a research group called [[DORA]] has asked thousands of teams how they work. A handful of numbers turned out to say the most.`,
        talk(
          'Jonna: It’s so much better now!|Emre: I’ve repaired something every week.|Wim: We used to have quiet months.|Jonna: Then let’s count.',
        ),
      ),
      page(
        'The five numbers',
        `Two of them say how quickly you are, and three how steady. You can get all of them from your repository and a list of bad moments. Tap one.`,
        parts(
          'grid',
          'How often?=Deployment frequency: how often something new gets to your users. Per day, per week, or per month.|How long?=Change lead time: from the commit to the summit. Not from the idea, since that would measure something else.|How often is it bad?=Change fail rate: out of 100 rides, how many needed help right away, such as a way back or a quick repair?|How quickly again?=Failed deployment recovery time: from the bad ride until everything works again.|How much unplanned?=Deployment rework rate: the share of rides that nobody had planned, because something in use was broken.',
        ),
      ),
    ],
    [
      page(
        'Quick or careful? Both',
        `The most surprising result is this one. You’d think that a team has to choose: many rides, or few mistakes. In the data, it’s not like that. Teams that ride often tend to break less, too, and those with rare, large releases often do badly on every count.

You’ve seen the reason in this course. Whoever rides ten times a day can only do it with small changes, a robot that tests, and a way back that’s used all the time. And those are the same things that keep the guests happy.`,
        table(
          'A year at Arven,Last winter,This winter/Rides per month,1,46/From commit to summit,24 days,5 hours/Bad rides,1 in 3,1 in 12/Working again after,7 hours,9 minutes/Unplanned rides,1 in 4,1 in 13',
        ),
      ),
      page(
        'The average fools you',
        `From the commit to the summit: how long does it take? This month, ten changes needed three hours each. One was forgotten and lay around for some time.`,
        dial(
          'Days forgotten',
          '0|5|*20|40',
          (n) => {
            const mean = (10 * 3 + n * 24 + 3) / 11
            return `With one change that was forgotten for {} days, the average is **${mean < 10 ? mean.toFixed(0) : Math.round(mean)} hours**. The one in the middle still says 3 hours. ${n ? 'So look at the middle one, the median, and then talk about the forgotten one.' : 'Without it, both say the same.'}`
          },
          (n) => {
            const mean = Math.round((10 * 3 + n * 24 + 3) / 11)
            return columns(`Average:${mean}|Middle:3`, 'hours')
          },
        ),
      ),
    ],
    [
      page(
        'A thermometer isn’t a medicine',
        `Once a number becomes a goal, it stops being a good number. “Everybody rides twice as often from now on!” That’s easy: cut each change into two and nothing is better. “Fewer bad rides!” Then a bad ride is simply called something else.

So use them like Wim uses the thermometer at the summit. You look at it, you ask why, and you don’t hold a lighter under it. Compare a team with itself, a few months ago, and never with the team next door. They have a different mountain.`,
        cheat(
          'How to use the five',
          'Look at: The trend over months, not one bad week|Compare: The team with itself|Together: Quick and steady, never one without the other|Ask: What takes the longest right now?|Never: As a grade for a person, or as a prize',
        ),
      ),
    ],
  ),
  1974: lesson(
    [
      page(
        'The math of a full cabin',
        `Let’s say that one change in twenty has a mistake that all your tests miss. That’s not bad at all. Now ten changes ride up together. For the ride to go well, all ten have to be fine, and the chance for that is only about 60 percent.

So four of ten rides go wrong, although each single change is quite safe. And the big ride has a second problem. When the bell rings, there are ten suspects on board, and maybe two of them only cause trouble together.`,
        compare(
          'One change per ride=5 of 100 rides go wrong. And you know at once which change it was.',
          'Ten changes per ride=40 of 100 rides go wrong. And then the search begins.',
        ),
      ),
      page(
        'Fill the cabin',
        `Each change has a mistake in one of twenty cases, no matter how it rides. How often does the whole ride go wrong if you put more of them on board?`,
        dial(
          'Changes on board',
          '1|3|*10|30',
          (n) => {
            const p = Math.round((1 - 0.95 ** n) * 100)
            return `With {} on board, **${p} of 100** rides go wrong${n > 1 ? `, and each time, there are ${n} suspects` : ', and there’s only one suspect'}. ${n === 30 ? 'That’s the big release at the end of the quarter.' : n === 1 ? 'The same mistakes as before, but one at a time.' : ''}`
          },
          (n) => {
            const p = Math.round((1 - 0.95 ** n) * 100)
            return waffle(`Goes well:${100 - p}|Goes wrong:${p}`)
          },
        ),
      ),
    ],
    [
      page(
        'A law for lines',
        `In front of the turnstile, 60 people are waiting. Every minute, 20 get through. How long will you stand there? Three minutes, of course. That’s [[Little’s law]], and it holds for nearly every line in the world: how many are waiting, divided by how many get through.

It holds for changes, too. If 30 of them are open, and three a day get to the summit, then a change takes ten days. Nobody has to be slow for that. If you want it to be quicker, you can work harder, which rarely helps. Or you begin with less at once.`,
        table(
          'Open,Up per day,Each one takes/60 guests,20 a minute,3 minutes/30 changes,3 a day,10 days!!/9 changes,3 a day,3 days',
        ),
      ),
      page(
        'How to cut a big thing',
        `“This one can’t be made smaller.” Usually it can. Here’s how the new ticket page became four rides, and after each of them, everything still worked.`,
        walk(
          'Make room=First tidy up the old code, so that the new thing will fit. Nothing changes for the guests.|Add it, unused=The new price calculation is there, and nobody calls it yet. It can’t break anything.|Behind a switch=The new page is up there, but only the team sees it.|Take away the old=Everybody has the new page. The old one goes, and so does the switch.',
          (i) =>
            jobs(
              ['tidy up', 'unused', 'switch', 'old goes']
                .map(
                  (n, k) =>
                    n +
                    (k < i ? '+' : k === i ? '~' : '?') +
                    (k ? '<' + ['tidy up', 'unused', 'switch'][k - 1] : ''),
                )
                .join('|'),
              `Ride ${i + 1} of 4, with ${[40, 90, 120, 70][i]} lines`,
            ),
        ),
      ),
    ],
    [
      page(
        'What small cabins need',
        `Small only pays off if a ride costs next to nothing. If somebody has to press buttons for an hour each time, ten small rides are ten lost hours, and everybody will wait for a full cabin. So first the robot, then the small steps.

And small changes need quick reviews. If each one lies around for two days until somebody looks at it, you’ve only made the pile longer. Teams that do this well treat a waiting change like a waiting guest: whoever has just finished something looks at that one first.`,
        cheat(
          'Small, and still sensible',
          'Size: Something that somebody can read in ten minutes|Complete: It works alone and doesn’t break anything|Switch: What isn’t finished stays dark|Look: Waiting changes come before new ones|Limit: At most one open change per person, or two',
        ),
      ),
    ],
  ),
  1975: lesson(
    [
      page(
        'Who has turned this?',
        `Monday morning. The cable car runs at seven meters per second. In all papers, it says five. Who changed that, and when? Nobody knows. Maybe there was a good reason on Saturday night, and maybe somebody slipped on the panel.

This is called [[drift]]: what’s running slowly moves away from what you believe is running. Each change by hand is small and well meant. But after a year, nobody could build this mountain a second time.`,
        compare(
          'What’s written down=\`cabins: 12\` \`speed: 5\` \`price: 24\`',
          'What’s up there=\`cabins: 11\` \`speed: 7\` \`price: 24\` and a cable that nobody knows',
        ),
      ),
      page(
        'The plan hangs on the wall',
        `So turn it around. In the repository, there’s a file that says what the summit should look like. Whoever wants something else changes the file. A robot at the summit looks at the file every few minutes, compares, and makes it so.

This is called [[GitOps]]. The file has a history, so you know who, when and why. Each change is reviewed like code. And if the summit burns down, you have the plan for a new one.`,
        jobs(
          'your line+|review+<your line|the plan+<review|robot~:3 minutes<the plan',
          'Nobody touches the summit directly anymore',
        ),
      ),
    ],
    [
      page(
        'Who brings it up: push or pull?',
        `There are two ways to get the plan to the summit. The difference is who holds the key, and who looks after things between two rides.`,
        flip(
          'The pipeline pushes=The robot in the valley has a key to the summit and carries everything up. Simple, and good for the start. But that key lies in the valley, and between two rides, nobody looks at whether everything’s still right.',
          'The summit pulls=A robot lives at the summit and fetches the plan from the valley. No key leaves the mountain. And it doesn’t only look after a change, but all the time.',
          links('The pipeline|The summit', 'has the key to the summit|gets visitors', '0>1', 'Who|What'),
          links('The repository|The summit', 'can be read|fetches the plan itself', '1>0', 'Who|What'),
        ),
      ),
      page(
        'Every three minutes',
        `The robot at the summit doesn’t do anything clever. It repeats the same three steps, day and night, and it never gets bored.`,
        walk(
          'Look at the plan=Twelve cabins, five meters per second. That’s what was reviewed and merged.|Look at the summit=Twelve cabins, seven meters per second. There’s a difference.|Make it so=Back to five. And a line in the log: at 3:12, speed was 7 and should be 5.|Again=Three minutes later. If everything’s right, it does nothing at all, and that’s the normal case.',
          (i) =>
            table(
              [
                'Setting,Plan,Summit/cabins,12,?/speed,5,?',
                'Setting,Plan,Summit/cabins,12,12/speed,5,7!!',
                'Setting,Plan,Summit/cabins,12,12/speed,5,5',
                'Setting,Plan,Summit/cabins,12,12/speed,5,5',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Four rules, and an emergency',
        `A working group has written down what belongs to it. The wish is described and not the way: “twelve cabins”, not “hang up two more”. It’s kept in versions, and none of them is ever overwritten. The robot fetches it by itself. And it never stops comparing.

What if there’s a fire, and you have to turn something by hand? Then do it. But the robot will turn it back three minutes later, so you have to tell it to pause first. And write the change into the plan before you go home. Otherwise, the next round brings the fire back.`,
        cheat(
          'GitOps in four lines',
          'Declared: What it should look like, not how to get there|Versioned: In Git, with a history that nobody rewrites|Pulled: The robot fetches it, nobody pushes|Compared: All the time, not only after a change',
        ),
      ),
    ],
  ),
  1976: lesson(
    [
      page(
        'Look at it instead of reading it',
        `Emre has changed the snow report. In the review, Wim sees 40 red and 40 green lines. Are the snowflakes at the right spot? Is the text readable on a phone? You can’t see that in the lines.

So let the robot build a small mountain for each pull request, with a real address. Wim taps the link, looks at the page on the phone and writes: “The snowflake covers the price.” That’s a [[preview environment]]. It takes the robot three minutes, and it saves half a day of back and forth.`,
        talk(
          'The robot: Preview is ready: pr-218.arven.example|Wim: The snowflake covers the price.|Emre: Oh! Fixed.|The robot: Preview is updated.',
        ),
      ),
      page(
        'One test station for everybody',
        `Many teams have a single test station that all of them share. It works, as long as there are few of you.`,
        flip(
          'All on one=Jonna’s and Emre’s changes are both on it. The price is wrong. Whose fault is it? And nobody else can test until they’ve found out.',
          'One each=Jonna’s mountain has only Jonna’s change. If something’s wrong there, there’s only one suspect. And nobody waits.',
          jobs('Jonna+|Emre+|station!:whose fault?<Jonna,Emre'),
          jobs('Jonna+|Emre+|Jonna’s own+<Jonna|Emre’s own!<Emre'),
        ),
      ),
    ],
    [
      page(
        'What’s on such a mountain?',
        `It looks like the real one, only smaller: one cabin instead of twelve, and everything from the same recipe. The interesting question is what’s in the database.

A copy of the real guests would be the easiest way, and it’s a bad idea. Names, addresses and payments would lie on 30 mountains that hardly anybody watches. So the robot fills it with invented guests: one with a season pass, one with an expired ticket, one with a very long name. That’s even better for testing, because these cases are always there.`,
        table(
          'What,Summit,Preview/Cabins,12,1/Built from,the recipe,the same recipe/Guests,real ones,20 invented ones/Payments,real,test cards/Mails,to the guests,into a box that you can read/Address,arven.example,pr-218.arven.example',
        ),
      ),
      page(
        'And who cleans up?',
        `Each mountain costs a little, and nobody notices that. What matters is how long it stays, because every day, new ones come along.`,
        dial(
          'Days until it goes',
          '2|7|*30|90',
          (n) => {
            const up = Math.round(1.5 * n)
            return `With 1.5 new changes per day, and each mountain up for {} days, there are about **${up} at the same time**. At €2 a day each, that’s €${(up * 60).toLocaleString('en-US')} a month. ${n === 2 ? 'They go when the change is in.' : n === 7 ? 'Okay, but most of them are only standing around.' : 'Nearly all of them are forgotten.'}`
          },
          (n) => columns(`In use:3|Forgotten:${Math.max(0, Math.round(1.5 * n) - 3)}`, 'mountains'),
        ),
      ),
    ],
    [
      page(
        'It has to go by itself',
        `A mountain that a person has to take down stays. So the workflow gets a second half: when the pull request is closed, it doesn’t matter if it was merged or not, the robot removes everything with that number. And since robots stumble, too, another one goes around each night and takes whatever is older than a week.

By the way, for changes from strangers, the robot shouldn’t build a mountain right away. Somebody would run their code on your machines. First a person looks at it, then it’s built. You know this from the lesson about strangers at the door.`,
        code(
          'on:\n  pull_request:\n    types: [closed]\n\njobs:\n  clean:\n    runs-on: ubuntu-latest\n    steps:\n      - run: ./remove.sh pr-${{ github.event.number }}',
          [2, 8],
          'The second half: the change is in, so its mountain goes',
        ),
      ),
    ],
  ),
  1977: lesson(
    [
      page(
        'The last line is the worst one',
        `The run is red. You open the log, and it jumps to the end: “Process completed with exit code 1.” That’s about as helpful as “It didn’t work.” Above it, there are 52 failed tests, all in the ticket office. So something must be wrong with the tickets, right?

A log is a story in the order in which it happened. The end only tells you how it turned out. What you’re looking for is the moment at which it went wrong for the first time, and that’s nearly always further up.`,
        shifts(
          'Log:0-487 all fine;487-900! red, and red, and red',
          'line',
          '487 the reason',
          'Most people begin to read on the far right',
        ),
      ),
      page(
        'One reason, many consequences',
        `The certificate of the price list has expired, and nobody has noticed it yet. Follow what comes from that, step by step, down the log.`,
        walk(
          'Line 487=“ERROR: certificate has expired.” This is the only thing that has really happened.|Line 488=“No prices today, going on with an empty list.” Somebody meant well here. The program should have stopped.|Line 492=The first test wants the price for adults. There’s none. Red.|Line 898=52 tests have asked for a price. 52 are red, and none of them is wrong.',
          (i) =>
            strip('certificate|empty list|KeyError|52 red', [i], 'the reason|goes on|follows|follows'),
        ),
      ),
    ],
    [
      page(
        'How to read 900 lines in a minute',
        `You don’t read them. You search. First question: which step is red? The page shows it, and the other steps are out of the game. Second: where in this step does the first trouble stand? Search for \`error\`, \`fail\` and \`Traceback\`, and begin with the first hit, not the last.

Then read the ten lines above it. That’s often where the reason is, and it isn’t always red. And if you don’t know whether a line matters, open a green run from yesterday. Whatever is in both isn’t your problem.`,
        term(
          'run.log',
          '$ grep -n -i -m 3 "error" run.log\n60:WARNING: Running pip as root can lead to errors\n487:ERROR: certificate has expired\n516:KeyError: \'adult\'',
          [2],
        ),
      ),
      page(
        'What does it want to tell you?',
        `Some endings are always the same, and they lead you to a certain corner. Tap the first word to change it.`,
        choose(
          'exit code 1|exit code 127|exit code 137|No space left|Connection reset',
          [
            '{}: some command said no. **It could be anything**, so look for the first red line.',
            '{}: the shell doesn’t know the command. **Something isn’t installed**, or there’s a typo.',
            '{}: the program was killed from outside. **Most of the time, the memory was full.**',
            '{}: the disk of the machine is full. **Delete something first**, or take a bigger one.',
            '{}: the network was moody. Run it again. If it happens every week, **don’t load it from outside each time**.',
          ],
          (i) =>
            term(
              'the end of the log',
              [
                'Error: Process completed with exit code 1.',
                'pytets: command not found\nError: Process completed with exit code 127.',
                'Killed\nError: Process completed with exit code 137.',
                'OSError: [Errno 28] No space left on device',
                'curl: (56) Recv failure: Connection reset by peer',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Write logs that you’d like to read',
        `You’re not only a reader. Your own programs fill that log, too. A good message says what was wanted, what came instead, and what you can do. “Error 7” helps nobody at ten in the evening.

And stop at the first trouble. The program that went on with an empty price list meant well, and cost somebody an hour. If something that you need is missing, say it and stop, loudly and early. Then the last line is the reason, too.`,
        story(
          'Not helpful=\`Error 7\`|What was wrong=\`Certificate expired\`|With what=\`prices.arven.example\` \`expired: March 3\`|And what now=\`Renew it: docs/cert.md\`',
        ),
      ),
    ],
  ),
  1978: lesson(
    [
      page(
        'The worst moment',
        `A Saturday in February. The ticket office is down, and Jonna has the fix after ten minutes. Commit, push, and … nothing. The page says: “Runs are delayed. We’re looking into it.” The robot is ill.

This happens to all of them, a few times a year. The bad part is that everything rides through this robot: the tests, the build, the key for the summit. That was the whole idea. So the way up is now as important as the summit itself, and it needs a plan for a bad day.`,
        jobs(
          'fix+:10 min|pipeline!:delayed<fix|summit-<pipeline',
          'The fix is ready. It just can’t get up',
        ),
      ),
      page(
        'What’s still there?',
        `If the robot is gone, what do you still have? More than you think, as long as it isn’t all in one place. Tap a piece.`,
        parts(
          'grid',
          'The code=On each laptop. Git isn’t a window into a server: everybody has the complete history.|The recipe=It depends. If the steps are only in the workflow file, you need the robot for them. If they’re in a script, you can start it yourself.|The last package=In the registry, if that’s not in the same house. Going back to yesterday’s version often works without any build.|The key=Normally, only the robot gets it. That’s right, but then you need a second way that’s watched well.|The rules=They were in the robot’s head. Now you have to keep them yourself, so write them down.',
        ),
      ),
    ],
    [
      page(
        'A thin robot and a thick script',
        `Many workflow files are 300 lines long, and only the robot understands them. Try it the other way around. The real work is in scripts in your repository: \`./test.sh\`, \`./pack.sh\`, \`./up.sh\`. The workflow file only says who does what, and when.

That helps on normal days, too. You can run a step on your laptop before you push. You can move to another robot without writing everything anew. And on a bad day, somebody types three commands, and they’re the same ones as always.`,
        compare(
          'Only the robot can do it=\`run:\` \`  40 lines\` \`  of shell\`',
          'Everybody can do it=\`run: ./test.sh\` \`run: ./pack.sh\` \`run: ./up.sh\`',
        ),
      ),
      page(
        'Break the glass',
        `For the way by hand, somebody needs the key to the summit. On normal days, nobody should have it. So it’s behind glass, like a fire alarm, and it makes just as much noise.`,
        walk(
          'Break it=Two people together. The first one opens the envelope, and the second one sees it.|It rings=Everybody gets a message: the emergency key is in use, by whom, and why.|Ride up=Same script, same tests. One types, the other reads along.|Afterward=The key is changed. The fix goes through the normal pipeline once more as soon as it’s back, so that the plan and the summit agree again.',
          (i) =>
            shifts(
              [
                'Key:0-1* open|Bell:1-10? next|Way up:3-7? later',
                'Key:0-1 open|Bell:1-10* rings|Way up:3-7? next',
                'Key:0-1 open|Bell:1-10 rings|Way up:3-7* by hand',
                'Key:0-1 open;8-10* new one|Bell:1-10 rings|Way up:3-7 by hand',
              ][i],
              'min',
            ),
        ),
      ),
    ],
    [
      page(
        'Practice while the sun shines',
        `A plan that nobody has tried is a wish. So twice a year, on a quiet morning, pretend that the robot is ill, and bring up a tiny change by hand. The first time, it’ll take two hours, because the script needs a file that only the robot has, and the envelope can’t be found. That’s exactly why you’re doing it.

And think about what really lives in the same house. If the code, the robot, the packages, the documentation and the chat all come from one company, then the plan for the bad day shouldn’t be stored there.`,
        cheat(
          'If the robot is ill',
          'First: Can you go back? Yesterday’s package is ready|Then: How long will it take? Look at their status page once|By hand: Only with the script, only in twos|Key: Behind glass, with a bell, new afterward|Later: The same change through the normal line|Twice a year: Practice it, and measure the time',
        ),
      ),
    ],
  ),
  1979: lesson(
    [
      page(
        'A committee on Thursdays',
        `A large railway company wants to buy the app. They have a rule: each change needs the signature of a committee. It meets on Thursdays, seven people and 40 changes. Emre asks: “What exactly do they look at?” For 40 changes in one hour, there are 90 seconds each.

The rule has a history. Once, something went badly wrong, and somebody said: “From now on, somebody has to look at it.” That’s human, and it feels safe. But does it help?`,
        shifts(
          'Change:0-0.4 done;0.4-6? waits;6-6.2* 90 s;6.2-7 rides',
          'day',
          '6 Thu',
          'Six days of waiting for a minute and a half',
        ),
      ),
      page(
        'What was found out',
        `The same researchers who came up with the five numbers looked at this. They compared teams that need a signature from outside with teams that don’t.`,
        flip(
          'What was hoped for=The committee takes time, but fewer rides go wrong. That would be a fair deal.',
          'What came out=Teams with approval from outside were slower. There was no sign that fewer of their changes went wrong.',
          table('With a signature from outside,Hoped for/How quick?,slower/How many bad rides?,fewer'),
          table(
            'With a signature from outside,Found/How quick?,slower/How many bad rides?,no sign of fewer!!',
          ),
        ),
      ),
    ],
    [
      page(
        'Why it doesn’t help',
        `It’s not the fault of the people. They see the change days later, they haven’t written it, and they don’t know this part of the code. What can they say apart from “looks good”? And because everything waits for Thursday, it rides up in one big pile on Friday. You know what that means.

In the end, the signature creates a feeling. Those who’ve built it think: “Somebody else will look at it.” And the committee thinks: “They surely have tested it.”`,
        table(
          'Who looks?,When?,Knows the code?,Finds/A robot,after two minutes,every rule that you’ve given it,what’s forgotten/A colleague,on the same day,yes,wrong thinking/A committee,on Thursday,hardly,missing papers',
        ),
      ),
      page(
        'What do auditors really want?',
        `“But we’re a bank. We have to!” It’s worth reading the rule itself. Mostly, it says that nobody may bring something up alone, and that you can prove it later. Tap a wish.`,
        parts(
          'grid',
          'Nobody alone=Four eyes. A colleague agrees before the merge, and the robot doesn’t let anything through without that.|It was tested=Each run is stored: which tests, when, with which result.|Who was it?=The commit has a name, the review has one, and the ride has one.|What’s up there?=The package has a number that leads to exactly one commit.|Nobody went around it=The key belongs to the robot. If somebody breaks the glass, there’s a bell and a note.',
        ),
      ),
    ],
    [
      page(
        'Rules that a machine can keep',
        `So the pipeline isn’t a way around the rules. It’s the best place for them. A rule on paper is kept on good days. A rule in the pipeline is kept on every ride, and it writes down that it was. Many teams that have to follow strict rules find that their audits have become easier since then.

And the committee? It’s still needed, for something better: for the few truly dangerous changes, and for the question of which rules there should be. That’s worth a Thursday.`,
        cheat(
          'From paper to pipeline',
          'Somebody has to look: A required review|It has to be tested: Required checks|Only certain people: Owners for certain folders|Not at night: A window in the environment|We have to prove it: The history of the runs|It’s dangerous: Then ask the experts, and only then',
        ),
      ),
    ],
  ),
  1980: lesson(
    [
      page(
        'Look down once',
        `You’re at the summit. Far below, you see the valley, and somewhere there, somebody is typing a line. A few minutes later, it’s up here with you, in the hands of two thousand guests.

At the beginning, that took three weeks and a sleepless night. What has changed isn’t that people type more quickly or make fewer mistakes. The cabins have become small, a robot carries them, each gate asks one question, and there’s always a way down. None of these is a trick. But each of them makes the next one possible.`,
        ride(
          'Valley:a line of code|Summit:two thousand guests',
          '0.15 blue small|0.38 blue tested|0.62 blue packed once|0.86 mint a few first',
          'Today, all of it in 28 minutes',
        ),
      ),
      page(
        'Where a mistake gets off',
        `A mistake costs little if it’s found early, and a lot if it’s found late. Go along the line, and see what each stop is for.`,
        walk(
          'On the laptop=A wrong word, a missing bracket. It’s found while you type, and it costs a few seconds.|In the empty room=“It works on my machine” ends here. A wrong price, a forgotten file. It costs some minutes.|At the test station=A setting that’s missing up there, a table that has changed. It costs an hour.|In the first cabin=What only real guests do, under real load. It costs a few of them a bad moment.|At the summit=Whatever nobody thought of. It costs a lot, unless the way down is short.',
          (i) =>
            table(
              'Found where?,What it costs/' +
                [
                  'on the laptop,seconds',
                  'in the empty room,minutes',
                  'at the test station,an hour',
                  'in the first cabin,a few unhappy guests',
                  'at the summit,a very long evening',
                ]
                  .map((r, k) => r + (k === i ? '!!' : ''))
                  .join('/'),
            ),
        ),
      ),
    ],
    [
      page(
        'Where do you begin?',
        `Your own project probably looks more like the old Arven. Don’t build everything at once. That would be a very large cabin. Take one step, wait until it’s normal, and then take the next.

The order matters more than the tools. Without tests, a quick robot only brings mistakes up more quickly. Without small changes, a first cabin tells you that something’s wrong, but not what. And before anything else, make sure that you can go back. After that, everybody gets braver.`,
        table(
          'Step,What you do,What you get/1,a way back that somebody has tried,sleep/2,one test that runs at each push,trust/3,pack once and bring the same thing up,no surprises/4,cut changes smaller,quick answers/5,a robot brings it up,no more nights/6,first a few guests,hardly any bad days',
        ),
      ),
      page(
        'What’s in your way?',
        `At any time, one thing slows you down the most. Making something else quicker doesn’t help much. Tap the first word to change it.`,
        choose(
          'Waiting for a review|A slow test run|Rare, big releases|Fear of the button',
          [
            '{}: smaller changes, and **whoever finishes something first looks at what’s waiting**.',
            '{}: the quickest tests first, the slow ones side by side. **Ten minutes is a good goal.**',
            '{}: once every two weeks, then once a week, then daily. **Whatever hurts gets easier if you do it often.**',
            '{}: practice the way back until it’s boring. **Nobody is afraid of a button that has an undo.**',
          ],
          (i) =>
            columns(
              [
                'Write:4|Review:30|Tests:1|Ride:1',
                'Write:4|Review:3|Tests:14|Ride:1',
                'Write:4|Review:3|Tests:1|Waits:90',
                'Write:4|Review:3|Tests:1|Hesitate:20',
              ][i],
              '',
              'Hours until a change is up there',
            ),
        ),
      ),
    ],
    [
      page(
        'The last cabin of the day',
        `It’s ten past five. Wim closes the ticket office, and the last cabin floats down into the valley, half empty and right on time. Jonna’s change from this afternoon has been up there for an hour. Nobody has noticed, and that’s the greatest praise.

If you take one sentence with you, take this one: make it easy to do small things, and easy to undo them. The rest follows. And tomorrow morning, before the first guest arrives, a small robot will have checked everything once more.`,
        cheat(
          'The whole course on one page',
          'Small: One change, one ride|Written down: A recipe in the repository, run in an empty room|Quick: An answer within ten minutes|Honest: No red that everybody ignores|Once: Pack it once, bring the same thing up|Careful: Few guests first, and count|Back: Always possible, always practiced|Calm: Friday is a day like any other',
        ),
      ),
    ],
  ),
}
