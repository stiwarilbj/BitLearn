import { money, n0, nice, per, type Case } from '../interview/model.ts'
import {
  cheat,
  code,
  columns,
  fleet,
  jobs,
  shifts,
  sim,
  strip,
  table,
  waffle,
  wire,
} from '../read/model.ts'

const round = (x: number) => (x < 10 ? x.toFixed(1).replace('.0', '') : n0(x))
const time = (min: number) =>
  min < 1
    ? round(min * 60) + ' s'
    : min < 90
      ? round(min) + ' min'
      : min < 2880
        ? round(min / 60) + ' h'
        : round(min / 1440) + ' days'
// The chance that at least one of n goes wrong
const any = (n: number, p: number) => 1 - (1 - p) ** n

// Six interviews of 45 minutes, one for each unit. Every step adds parts to the plan and a new sketch.
const all: Case[] = [
  {
    title: 'One release a month, and a sleepless night',
    brief:
      'We make the calendar for 400 dental practices. Once a month, all eleven of us stay until two in the morning, because that’s when the new version goes up. Every third time, something’s wrong afterward. Now my boss wants a release every two months, so that it hurts less often. What would you do?',
    aim: 'Do you see that the size of the release is the problem? And can you get there in steps that the team survives?',
    asks: [
      [
        'What exactly happens in such a night?',
        'We have a document with 61 steps. One of us reads, one types, and the others wait in case they’re needed. The calendar is closed from ten in the evening.',
        '61 steps by hand. Then the document is my first program.',
      ],
      [
        'How much is new each time?',
        'About 90 changes. We collect them for four weeks, and then there’s a week in which nobody may change anything.',
        'With 90 things on board, nobody can say which one broke it.',
      ],
      [
        'What’s usually wrong afterward?',
        'Mostly something silly. A setting that’s missing on the server, or two changes that don’t like each other.',
        'So a place that looks like the real one would have found it the day before.',
      ],
      [
        'How do you get back to the old version?',
        'Back? We’ve never done that. We repair it until it works.',
        'That’s why all eleven have to be there. I’d begin with the way back.',
      ],
    ],
    dials: [
      { name: 'Changes per month', min: 10, max: 300, step: 10, start: 90 },
      { name: 'Of 1,000 changes, this many are bad', min: 1, max: 30, step: 1, start: 5 },
      { name: 'Releases per month', min: 0.5, max: 30, step: 0.5, start: 1 },
      { name: 'Hours of work for one release', min: 0.5, max: 60, step: 0.5, start: 44 },
    ],
    math: ([changes, bad, rides, hours]) => {
      const each = Math.max(1, changes / rides)
      return [
        ['Changes in one release', n0(each)],
        ['A release goes wrong', per(100 * any(each, bad / 1000))],
        ['A finished change waits', time((30 / rides / 2) * 1440)],
        ['Work for releases per month', n0(rides * hours) + ' h'],
      ]
    },
    say: ([changes, bad, rides, hours]) => {
      const each = Math.max(1, changes / rides),
        p = Math.round(100 * any(each, bad / 1000))
      return rides * hours > 80
        ? `With ${n0(rides * hours)} hours a month, nobody would do anything else. So the order matters: first a robot does the ride, and only then do we ride more often.`
        : p > 20
          ? `${p} of 100 releases go wrong, although nearly every single change is fine. That’s the math of a full cabin. More care won’t help much. Fewer changes per release will.`
          : `Now ${p} of 100 releases go wrong, and there are only ${n0(each)} suspects each time. Nobody has become more careful for that. The cabins are smaller.`
    },
    plan: wire(
      'Team:0:0|Repository:1:0|Robot:2:0|Package:3:0|Test station:3:1|Practices:2:1|Way back:1:1|Switches:2:2',
      '0>1 small changes|1>2 each push|2>3 packs once|3>4 first here|4>5 then here|6>5 yesterday’s package|7>5 on for some',
      [2, 6],
    ),
    steps: [
      [
        'The document becomes a program',
        'I’d take the 61 steps and write each of them down so that a machine can do it. Not all at once: ten this week, and the person who types skips those. After a month, the document is a file in the repository. Then nobody can forget step 38 anymore, and the night is already shorter.',
        3,
        2,
      ],
      [
        'Try it out where nobody gets hurt',
        'The robot packs the calendar once and brings it to a test station that looks like the real one, with the same settings and invented patients. If something’s missing, we notice it there, on a Tuesday afternoon. Then the very same package goes to the practices.',
        6,
        5,
      ],
      [
        'A way back that takes two minutes',
        'We keep the last ten packages, and one button brings yesterday’s back. We use it on the test station each week, so that it really works. From that day on, eleven people don’t have to stay. One is enough, and after a while, nobody has to be awake.',
        7,
        6,
      ],
      [
        'And only now, more often',
        'Every two weeks, then every week, then every day at eleven in the morning. Changes that aren’t finished ride along behind a switch. And for the practices, something new only becomes visible when we say so.',
        8,
        7,
      ],
    ],
    looks: [
      table(
        'On paper,In the recipe/Log in to server 3,the robot has a key of its own/Copy the folder,one line/Check if it works,three tests/Tell the others,it does that by itself',
      ),
      jobs(
        'pack+|station+:a copy<pack|try it+:3 min<station|practices~<try it',
        'The same package, two stops',
      ),
      shifts(
        'Until now:0-1 notice;1-6! repair it at night|With the button:0-0.6 notice;0.6-1.2* back',
        'h',
        '',
        'The same mistake, twice',
      ),
      columns('Once a month:90|Weekly:22|Daily:4', '', 'Changes on board. The work is the same'),
    ],
    twists: [
      {
        name: 'Less often',
        ask: 'But my boss has a point, right? If something hurts, you should do it less often.',
        weak: 'No. Today, everybody releases daily.',
        strong:
          'That would be right if it hurt the same each time. But it grows. With two months on board, that’s 180 changes, and then six of ten releases go wrong, not three. And the repair takes longer, since there are twice as many suspects. I’d show your boss exactly these two numbers and ask for three months to try the other way.',
        at: [0, 5],
        look: columns(
          'Every two months:59|Monthly:36|Weekly:11|Daily:2',
          '%',
          'Releases that go wrong, with the same changes',
        ),
      },
      {
        name: 'Nobody wants news',
        ask: 'Our dentists have already complained. They don’t want to see new buttons each morning.',
        weak: 'They’ll get used to it.',
        strong:
          'They’re right, and it’s no contradiction. Bringing something up and showing it are two things. Repairs ride up at once, and nobody sees those. Whatever changes how somebody works stays behind a switch, and we turn it on for everybody on the first Monday of the month, with a short note a week before. If one practice wants to try it first, it’s one click.',
        at: [7, 5],
        look: shifts(
          'Repairs:0-1 up;1-2 up;2-3 up;3-4 up|New buttons:0-3? up there, dark;3-4* visible',
          'week',
          '3 Monday',
        ),
      },
      {
        name: 'Day nine',
        ask: 'We’ve done it. We ride every day. On the ninth day, the calendar’s down for 20 minutes, at ten in the morning. My boss wants the old way back.',
        weak: 'These things happen.',
        strong:
          'Then let’s compare honestly. In the old month, the calendar was closed for four hours, and after every third release, half a morning was gone. Now it was 20 minutes. Still, I’d like to know why the test station didn’t find it, and why it took us 20 minutes and not two. Those are two small changes, and I’d bring them up this week. In small cabins, of course.',
        at: [5, 6],
        look: columns(
          'Closed at night, old:240|Broken, old:80|Broken, new:20',
          ' min',
          'Per month, on average',
        ),
      },
    ],
    more: [
      [
        'What would you do in the first week?',
        'Sit next to the two who read and type, and time each step. Then I’d turn the five slowest or most dangerous ones into a script. The next release is already half an hour shorter, and that convinces people better than a talk.',
      ],
      [
        'Do we still need the week in which nobody may change anything?',
        'Not once the test runs at each push. That week exists because you don’t know if things fit together. If you know it every day, you can give the week back to the team.',
      ],
      [
        'How do you see that it’s working?',
        'I’d write down three numbers before I touch anything: how long a change waits, how many releases go wrong, and how long the calendar’s down. After three months, we look again.',
      ],
    ],
    sheet: cheat(
      'From a night to a button',
      'First: A way back that somebody has tried|Then: The document becomes a recipe|Then: A station that looks like the real one|Only then: More often, and smaller|Show it: A switch, on a day that suits the users|Order: A robot before the small steps|Proof: Three numbers, before and after',
    ),
    model: sim(
      'monthride',
      {},
      'Guests see mistakes for at most *1 hour*, changes wait for at most *1 day*, and the team spends at most *5 hours* on it.',
      'down<=1 wait<=1 team<=5',
    ),
  },
  {
    title: 'Fifty-two minutes for a comma',
    brief:
      'We’re 60 developers, and everything is in one repository: 40 projects, from the website to the invoices. Whoever changes a comma waits 52 minutes for the light. In the morning, there’s also a line in front of the machines. Make it quick, but don’t let anything slip through.',
    aim: 'Do you measure before you rebuild? And do you know the price of only testing what has changed?',
    asks: [
      [
        'What happens in those 52 minutes?',
        'Eight minutes to load packages, four to build, and then 40 minutes of tests, one project after another.',
        'So most of it is waiting in a row, and that can stand side by side.',
      ],
      [
        'What does a normal change touch?',
        'One or two projects. But if somebody changes one of the shared parts, it can be 20.',
        'Then we usually test 38 projects that can’t have changed at all.',
      ],
      [
        'Do you know who depends on whom?',
        'Roughly. There’s a file with that in each project. It’s mostly right.',
        'Mostly is the word that I’ll come back to.',
      ],
      [
        'What do people do while they wait?',
        'They begin with something else. And on Fridays, somebody merges without waiting.',
        'So the gate is already open. Slow gates get climbed over.',
      ],
    ],
    dials: [
      { name: 'Changes per day', min: 20, max: 400, step: 10, start: 120 },
      { name: 'Minutes of tests for everything', min: 10, max: 180, step: 5, start: 40 },
      { name: 'Percent of it that a change touches', min: 5, max: 100, step: 5, start: 30 },
      { name: 'Machines side by side', min: 1, max: 20, step: 1, start: 4 },
    ],
    math: ([changes, tests, touched, side]) => {
      const part = touched / 100,
        answer = 1.5 + 4 * part + (tests * part) / side
      return [
        ['Today, the answer takes', time(12 + tests)],
        ['Then, it takes', time(answer)],
        ['Machine time per day', n0((changes * (1.5 * side + (4 + tests) * part)) / 60) + ' h'],
        ['People wait, all together', n0((changes * answer) / 60) + ' h per day'],
      ]
    },
    say: ([, tests, touched, side]) => {
      const part = touched / 100,
        answer = 1.5 + 4 * part + (tests * part) / side
      return answer > 15
        ? `Still ${time(answer)}. People leave their desk for that. I’d look at the slowest project next, or put more machines side by side.`
        : (tests * part) / side < 1.5
          ? `${time(answer)}, and by now, the start of the machines takes longer than the tests. More of them wouldn’t help anymore, they’d only cost something.`
          : `${time(answer)}. You can wait for that with a glass of water. Leaving things out helps the most, and side by side does the rest.`
    },
    plan: wire(
      'Change:0:0|What’s touched?:1:0|Quick checks:2:0|Tests, split:3:0|Pantry:1:1|Line to main:3:1|Main:2:1|Night run:2:2',
      '0>1 a comma|1>2 only those|2>3 if they’re green|4>2 packages|3>5 green|5>6 one after another|6>7 everything, once a day',
      [1, 7],
    ),
    steps: [
      [
        'Only what can have changed',
        'The robot looks at which files are different, and then follows the arrows: which project is it, and who uses it? Only those are built and tested. First come the checks that take seconds, because a wrong comma shouldn’t have to wait for a browser. For the usual change, that’s 3 projects and not 40.',
        3,
        2,
      ],
      [
        'Side by side, and with a pantry',
        'What’s left is spread over several machines, the longest pieces first, so that all of them finish at about the same time. And the packages come out of a pantry. Its label is made from the lock file, so nobody ever gets old packages by accident. That turns eight minutes into half a minute.',
        5,
        4,
      ],
      [
        'A line in front of main',
        'Two changes can both be green and still not fit together. With 120 a day, that happens every week. So whoever is finished gets in line, and the robot tests them as they’ll be on main, a few at a time. Main stays green, and nobody has to rebuild in the morning.',
        7,
        6,
      ],
      [
        'And everything, once a day',
        'We leave things out, so we have to check whether that was right. Each night, everything runs, all 40 projects. If something’s red there that was skipped during the day, an arrow is missing in our list. That’s a mistake in the list, and we repair it.',
        8,
        7,
      ],
    ],
    looks: [
      table(
        'You change,Uses it,So we test/the website,nobody,1 project/the calendar,2 apps,3 projects/the shared money part,almost everybody,22 projects!!',
      ),
      shifts(
        'Before:0-8 packages;8-12 build;12-52! 40 projects in a row|After:0-1 ;1-2 build;2-5* tests ×4',
        'min',
        '',
        'The same change to the website',
      ),
      strip('A|B|C|D', [2], 'green|green|red, goes out|green, tests again'),
      waffle('Tested during the day:30|Only at night:70'),
    ],
    twists: [
      {
        name: 'It slipped through',
        ask: 'Last week, somebody changed a text in the shared part. The robot said that nobody uses it, and the invoices were broken all day.',
        weak: 'Then we’d better test everything again, to be safe.',
        strong:
          'Then all of you would pay 50 minutes, 120 times a day, for one arrow that was missing. I’d rather repair the arrow. The invoices read that text directly from the folder, and that’s not in any file. So I’d add a check: whoever opens a file of another project without having said so gets a red light. And the night run would have shown it by the next morning.',
        at: [1, 7],
        look: jobs('shared text+|website+<shared text|invoices!:nobody knew<shared text'),
      },
      {
        name: 'The pantry has gone bad',
        ask: 'Since yesterday, some runs are red with a strange error in a package. If somebody starts them again, they’re sometimes green.',
        weak: 'We’ll empty the cache every night.',
        strong:
          'Sometimes green sounds like two different pantries. I’d compare a red and a green run and look at which box each of them has taken. My guess is that the label is too rough: maybe the version of the language isn’t in it, and old packages meet a new version. So I’d put that into the label. Emptying it every night only hides it, and costs all of you eight minutes each morning.',
        at: [4],
        look: code(
          "key: pip-${{ hashFiles('**/requirements.txt') }}\n\nkey: pip-3.14-${{ hashFiles('**/requirements.txt') }}",
          [2],
          'The second label also knows which Python it is',
        ),
      },
      {
        name: 'Take it apart',
        ask: 'Our new CTO says: 40 projects, 40 repositories. Then every pipeline is quick by itself.',
        weak: 'One repository is more modern. Google does it, too.',
        strong:
          'Then the website really would be quick. But a change to the shared money part turns into 22 changes in 22 repositories, and somebody has to bring them up in the right order. The dependencies don’t disappear. You only can’t see them anymore. I’d cut out what has nothing in common with the rest, maybe the two old tools. The others stay together, because they’re changed together.',
        at: [1, 6],
        look: table(
          'A change to,In one repository,In forty/the website,3 min,3 min/the money part,1 change,22 changes!!',
        ),
      },
    ],
    more: [
      [
        'What would you do on the first day?',
        'Take the last 200 runs and write down how long each step took. I’d bet that three of the 40 projects need half of the time. If so, that’s where I start, and not with the clever part.',
      ],
      [
        'What’s a good goal?',
        'Ten minutes, for nine of ten changes. Up to there, people wait for it. If it’s longer, they start something else, and coming back costs more than the test itself.',
      ],
      [
        'What about the line in front of the machines in the morning?',
        'First stop runs that nobody needs anymore: whoever pushes again doesn’t care about the run before. After that, there are fewer minutes per change, and the line is probably gone. If not, I’d rent more machines between nine and eleven.',
      ],
    ],
    sheet: cheat(
      'From 52 minutes to 5',
      'Measure: Which step takes how long?|Leave out: What can’t have changed|Order: Seconds before minutes|Side by side: The longest pieces first|Pantry: The label knows everything that matters|Line: Test it the way it’ll be on main|At night: Everything, to check the list',
    ),
    model: sim(
      'touched',
      {},
      'Miss *no* mistake this week, with less than *100* minutes of tests. Then change a part that at least *5* parts depend on.',
      'missed<=0 week<=100 wide>=5',
    ),
  },
  {
    title: 'The tests that nobody believes',
    brief:
      'We have 4,000 tests, and we’re proud of them. But every third run is red, and mostly for no reason. So people press “Run again” until it’s green. Last week, a real mistake got through like that: some customers paid twice. How do we get back to tests that mean something?',
    aim: 'Do you treat a red light that lies as a mistake of its own? And do you find out which ones lie, before you throw anything away?',
    asks: [
      [
        'How do you know that a red light was for no reason?',
        'We press the button again. If it’s green then, it was nothing.',
        'But then a mistake that only shows up now and then looks exactly like nothing.',
      ],
      [
        'What was it with the customers who paid twice?',
        'If somebody clicked twice quickly, it went wrong. The test for that had been red in one of four runs. Everybody knew it as the moody one.',
        'So the test was right. It was the code that was moody.',
      ],
      [
        'How many of the 4,000 are like that?',
        'No idea. It feels like a different one each time.',
        'The robot has all the old results. We can count.',
      ],
      ['Who repairs such a test?', 'Whoever has time.', 'So nobody. Each of them needs a name.'],
    ],
    dials: [
      { name: 'Moody tests', min: 0, max: 200, step: 5, start: 40 },
      { name: 'Each of them lies once in this many runs', min: 20, max: 1000, step: 20, start: 100 },
      { name: 'Runs per day', min: 10, max: 500, step: 10, start: 80 },
      { name: 'Minutes per run', min: 2, max: 60, step: 1, start: 18 },
    ],
    math: ([moody, lies, runs, minutes]) => {
      const red = any(moody, 1 / lies)
      return [
        ['A good change is red', per(100 * red)],
        ['False alarms per day', n0(runs * red)],
        ['Lost each day by pressing again', time(runs * red * minutes)],
        ['With only 5 moody ones left', per(100 * any(Math.min(5, moody), 1 / lies))],
      ]
    },
    say: ([moody, lies, runs, minutes]) => {
      const red = any(moody, 1 / lies)
      return red < 0.03
        ? `Only ${per(100 * red)} of the good changes are red. Then people stop and look when it happens, and that’s all we want.`
        : `${moody} of 4,000 tests is just ${(moody / 40).toFixed(1)} percent, and each is right nearly every time. Together, they still turn ${per(100 * red)} of all good changes red. That costs ${time(runs * red * minutes)} a day, and worse, it teaches everybody to look away.`
    },
    plan: wire(
      'Change:0:0|Gate:1:0|Main:2:0|Diary:0:1|Bench:1:1|Somebody:2:1',
      '0>1 all the tests|1>2 green means green|1>3 each result|3>4 the moody ones|4>5 a name and a date|5>1 repaired',
      [1, 4],
    ),
    steps: [
      [
        'First, we count',
        'The robot writes each result into a diary: which test, which commit, red or green. If the same test is both red and green on the same commit, it’s moody. There’s nothing to discuss about that. After one week, we have a list, and I’m quite sure that ten of them cause half of the trouble.',
        4,
        3,
      ],
      [
        'A bench for the moody ones',
        'Whoever is on the list no longer blocks anybody. But it’s not deleted: it keeps running next to the others, and its results go into the diary. From this day on, a red light in the gate means that something’s broken. And we can say something that we couldn’t before: nobody presses again without looking.',
        5,
        4,
      ],
      [
        'A name and two weeks',
        'Each test on the bench gets an owner and a date. In these two weeks, it’s repaired, written anew, or deleted on purpose. First come those that guard money. And whoever repairs one has to ask: is the test moody, or the thing that it tests?',
        6,
        6,
      ],
    ],
    looks: [
      table(
        'Test,Runs,Red and green on the same commit/map loads,412,31!!/pays only once,412,9!!/price for children,412,0',
      ),
      waffle('Reliable, in the gate:99|On the bench:1'),
      columns('Week 1:33|Week 3:14|Week 6:5|Week 10:2', '%', 'Good changes that are red for no reason'),
    ],
    twists: [
      {
        name: 'Let the robot press',
        ask: 'Why don’t we just let the robot repeat a red test, up to three times? Then everything would be green.',
        weak: 'Good idea, that saves us the clicking.',
        strong:
          'Green, yes. But look at the double payment. It went wrong in one of four tries. If one green out of four tries is enough, the test lets it through practically always. I’d repeat only to find out whether a test is moody, and write that into the diary. The first result still counts for new tests, and for everything about money.',
        at: [1, 3],
        look: table(
          'A mistake that shows in 1 of 4 tries,Gets through/one try,75 of 100/up to two tries,94 of 100/up to four tries,99.6 of 100!!',
        ),
      },
      {
        name: 'The bench is full',
        ask: 'Three months later, there are 300 tests on the bench. Nobody has touched them.',
        weak: 'We could have a week where everybody repairs tests.',
        strong:
          'Then the bench has become a trash can with a nice name. I’d set a limit: at most 20. If a new one comes, an old one has to be repaired or deleted first. And if the date is over, the robot suggests the deletion itself. That sounds hard, but a test that hasn’t meant anything for three months doesn’t protect us. It only looks like it.',
        at: [4, 5],
        look: columns('March:12|April:85|May:190|June:300', '', 'On the bench, without a limit'),
      },
      {
        name: 'Three causes',
        ask: 'Take the ten worst ones. What do you expect to find?',
        weak: 'Probably bad tests.',
        strong:
          'Mostly three things. A test waits for one second, and on a slow day, the page needs two. So it should wait for the page and not for the clock. Or two tests use the same customer and get in each other’s way, so each one needs its own. Or the test asks a real server far away. And then there’s the fourth one, the most expensive: the test is right, and the code is moody.',
        at: [5],
        look: strip(
          'sleep(1)|the same customer|a server far away|two clicks',
          [3],
          'wait for the page|one each|build a copy|a real mistake!',
        ),
      },
    ],
    more: [
      [
        'How do you get people to believe in the light again?',
        'With a promise that you can check: a red light in the gate is real. If somebody finds one that wasn’t, it goes onto the bench on the same day. After some weeks, nobody presses again without a reason.',
      ],
      [
        'Are 4,000 tests too many?',
        'Not if they’re quick. I’d rather ask what would happen if one was gone. If nobody can name the mistake that it would find, it can go.',
      ],
      [
        'How do you keep new moody ones out?',
        'A new test has to run 50 times before it’s allowed into the gate. The robot does that on the side. Whatever is moody shows it right there, and the person who wrote it still knows how it works.',
      ],
    ],
    sheet: cheat(
      'When the light lies',
      'Moody: Red and green on the same commit|Count: A diary, not a feeling|Bench: Runs along, but doesn’t block|Name: An owner and a date|Limit: At most 20 on the bench|Again: Only to measure, never to get it green|Ask: Is the test moody, or the code?',
    ),
    model: sim(
      'moody',
      {},
      'Put the moody ones aside, until no light *lies* anymore. Lose *none* that has found something.',
      'wrong<=0 lost<=0',
    ),
  },
  {
    title: 'Forty projects and one lost key',
    brief:
      'It’s Monday, eight in the morning. A tool that all of our 40 projects use in their pipeline was taken over by somebody on Sunday. Its new version writes the keys of the pipeline into the log. We have one key for our whole cloud, and it’s in all 40 projects. What do you do, now and afterward?',
    aim: 'Do you stop the bleeding before you look for reasons? And do you build it so that a stolen key is worth nothing next time?',
    asks: [
      [
        'How is the tool named in your workflow files?',
        'With its version, `@v4`. Everybody does it like that.',
        'That’s a label, and labels can be moved. So each run since Sunday has used the bad one.',
      ],
      [
        'What may the key do?',
        'Everything. It’s from the early days, and nobody has dared to touch it since then.',
        'Then the key goes first, before anything else.',
      ],
      [
        'Who can read the logs?',
        'Six of the projects are open source. Their logs are public.',
        'So somebody already has it. I don’t have to think about whether.',
      ],
      [
        'Can we see what the key was used for?',
        'The cloud writes that down. Nobody has ever looked at it.',
        'Today is a good day to begin.',
      ],
    ],
    dials: [
      { name: 'Projects', min: 5, max: 400, step: 5, start: 40 },
      { name: 'Runs per day in each', min: 1, max: 60, step: 1, start: 12 },
      { name: 'Hours until somebody notices', min: 1, max: 72, step: 1, start: 22 },
      { name: 'Hours that a key is valid', min: 0.5, max: 720, step: 0.5, start: 720 },
    ],
    math: ([projects, runs, hours, valid]) => {
      const work = (projects * 10) / 60
      return [
        ['Runs with the bad tool', n0((projects * runs * hours) / 24)],
        ['Places where the key has to be changed', valid > 24 ? n0(projects) : '0'],
        ['That takes one person', valid > 24 ? time(work * 60) : 'nothing'],
        ['The thief can use a key for', time(Math.min(valid, hours + work) * 60)],
      ]
    },
    say: ([projects, , hours, valid]) =>
      valid <= 1
        ? `A key that melts after ${time(valid * 60)}. By the time somebody finds it in a log, it doesn’t open anything anymore. We’d still clean up, but nobody would have to run.`
        : valid <= 24
          ? `The key dies by itself after ${time(valid * 60)}. That’s better than a year, but a program that searches logs only needs a minute.`
          : `The thief had ${n0(hours)} hours before anybody noticed, and gets some more while we change ${n0(projects)} projects by hand. So the most important number isn’t how quickly we react. It’s how long a key lives.`,
    plan: wire(
      'Tools of others:0:0|Allowed list:1:0|Pipeline:2:0|Key service:3:0|Our cloud:3:1|Registry:2:1|Bell:1:1',
      '0>1 by number, not by label|1>2 only these|2>3 who’s asking?|3>4 a key for 15 min|2>5 a signed package|5>4 checked at the door|2>6 who talks to whom',
      [3, 6],
    ),
    steps: [
      [
        'Today: close the door',
        'In this order. Switch off the key, even if some releases stop for that. Then block the tool for all projects at once, in the settings of the organization. Then look into the cloud’s log: what was done with this key since Sunday? And delete the public logs. From now on, tools of others come from a list, and each has the number of an exact commit and not a label.',
        3,
        2,
      ],
      [
        'Keys that melt',
        'We don’t put a new key into 40 projects. The pipeline shows a letter from GitHub: I’m the release of project 12, on the main line. The cloud checks it and gives out a key that’s only good for this project, and only for 15 minutes. If it ends up in a log tomorrow, that’s embarrassing, and nothing more.',
        5,
        4,
      ],
      [
        'A package with a signature',
        'A bad tool could also have changed what we ship. So the pipeline signs each package, and the note says from which commit it was built, and where. Our cloud only starts what has the right signature. For the packages since Sunday, that means: build them again from the source, and compare.',
        6,
        6,
      ],
      [
        'A bell',
        'We noticed it after 22 hours, and by chance. A pipeline talks to very few addresses: the code, the packages, our cloud. If it suddenly talks to a new one, somebody should get a message. And a key that’s used from another country should ring, too.',
        7,
        7,
      ],
    ],
    looks: [
      shifts(
        'Key:0-1! off|Tool:1-2 blocked|Cloud’s log:2-5 read|New way in:3-8 build it',
        'h',
        '',
        'Monday, from eight o’clock',
      ),
      table(
        'What’s in it?,The old key,The new one/Good for,everything!!,one project/Valid,forever!!,15 minutes/Lies around in,40 projects,nowhere',
      ),
      jobs('source+|build+:signs<source|registry+<build|start?:signed?<registry'),
      strip('code host|package shelf|our cloud|185.0.2.17', [3], 'known|known|known|who’s that?'),
    ],
    twists: [
      {
        name: 'We’re stuck in the past',
        ask: 'If everything has a fixed number, then we don’t get repairs either. Isn’t that just as dangerous?',
        weak: 'Security is more important than being up to date.',
        strong:
          'It’s true, a fixed number gets old. So a robot looks for new versions and opens a pull request for each, with the new number and the list of changes. We don’t take something on the first day, but after about a week. Most of the bad versions are found within days. Only if it closes a hole that’s being used right now do we take it at once, and then two people look at it.',
        at: [0, 1],
        look: shifts(
          'New version:0-1 is out;1-7? we wait;7-8* a pull request|A bad one:0-2! found, gone',
          'day',
          '7 a week',
        ),
      },
      {
        name: 'A stranger’s pull request',
        ask: 'Six of our projects are open. Strangers send us changes there, and the pipeline runs their code.',
        weak: 'Then we have to look at each of them very carefully.',
        strong:
          'We should, but I wouldn’t rely on it. The run for a stranger gets no keys at all, may only read, and works in a room that’s thrown away. It may test, and nothing else. Whatever needs a key runs after the merge, when one of us has read it. And the first change of a new person only runs after somebody has pressed OK.',
        at: [2, 3],
        look: table(
          'Who?,Runs tests,Gets a key/one of us,yes,only for the release/a stranger,after an OK,never!!',
        ),
      },
      {
        name: 'Who has to know?',
        ask: 'We’ve looked into the log. On Sunday evening, somebody opened a folder with customer invoices.',
        weak: 'Let’s first find out if anything was copied. Maybe nobody has to know.',
        strong:
          'Then it’s no longer only our problem. I’d call the person who’s responsible for data protection right now, because the clock is ticking: in the EU, it’s usually 72 hours until the authority has to be told. We keep the logs safe, and nobody cleans up anymore without writing it down. And our customers hear it from us, in simple words: what happened, what we’ve done, and what they should do.',
        at: [4],
        look: shifts(
          'The authority:0-72 has to know by the end|Our customers:12-36* a letter',
          'h',
          '72 limit',
        ),
      },
    ],
    more: [
      [
        'Would you still use tools of others?',
        'Yes, but fewer. Of the usual twenty, five are often three lines of shell. I’d write those myself. The rest go onto the list, and each needs a reason.',
      ],
      [
        'What do you do with the person whose workflow it was?',
        'I’d thank whoever noticed it. All 40 projects had written it like this, so it wasn’t a person. It was our habit, and the list changes it for everybody.',
      ],
      [
        'How do we know that we could do it faster next time?',
        'We practice. Twice a year, on a quiet morning, we act as if one key was gone and take the time. If it takes longer than an hour, we know what to work on.',
      ],
    ],
    sheet: cheat(
      'A key is gone',
      '1. Off: The key first, then the questions|2. Block: The tool, for everybody at once|3. Look: What was the key used for?|4. Tell: Data protection, then the customers|Labels: They move, numbers don’t|Keys: Small, and gone after 15 minutes|Practice: Twice a year, with a clock',
    ),
    model: sim(
      'meltingkey',
      {},
      'Give a key only to the *release*. If it’s stolen, it should be worth as little as possible.',
      'wrong<=0 harm<=1',
    ),
  },
  {
    title: 'A new way to pay for nine million phones',
    brief:
      'People pay for their bus tickets with our app. Nine million phones have it, and we’re changing how payments work: the server, the app, and the table where they’re stored. Four of ten people haven’t updated the app for two months. Nobody may pay twice, and we can’t close for a night. How do we bring this up?',
    aim: 'Do you keep old and new alive side by side? And can you say how many payments you need before a number means something?',
    asks: [
      [
        'What’s the worst that could happen?',
        'Somebody pays twice. Then we’re in the newspaper. If a payment fails, people are annoyed and try again.',
        'So paying twice needs its own guard, and I count it separately.',
      ],
      [
        'What if we have to go back quickly?',
        'The server takes five minutes. For the app, the store needs up to two days, and then people still have to update.',
        'Then nothing in the app may be final. The decision has to be on the server.',
      ],
      [
        'How often does a payment fail today?',
        'Four of 1,000. Mostly an empty card.',
        'That’s what I’ll compare with. The new one doesn’t have to be perfect, only not worse.',
      ],
      [
        'When do you notice that something’s wrong?',
        'The bank sends a list every evening.',
        'That’s too late for a first cabin. We need our own count, by the minute.',
      ],
    ],
    dials: [
      { name: 'Thousand payments per day', min: 50, max: 10000, step: 50, start: 3000 },
      { name: 'Percent that pay the new way', min: 0.5, max: 50, step: 0.5, start: 1 },
      { name: 'Of 1,000 payments, this many fail today', min: 1, max: 30, step: 1, start: 4 },
      { name: 'And this many more with the new way', min: 1, max: 30, step: 1, start: 4 },
    ],
    math: ([thousand, share, now, more]) => {
      const p = (now + more / 2) / 1000,
        need = (16 * p * (1 - p)) / (more / 1000) ** 2,
        hour = (thousand * 1000 * share) / 100 / 24
      return [
        ['Pay the new way, per hour', n0(hour)],
        ['Payments until you can tell', n0(need)],
        ['So you know it after', time((need / hour) * 60)],
        ['Payments that fail for it', n0((need * more) / 1000)],
      ]
    },
    say: ([thousand, share, now, more]) => {
      const p = (now + more / 2) / 1000,
        need = (16 * p * (1 - p)) / (more / 1000) ** 2,
        min = (need / ((thousand * 1000 * share) / 100 / 24)) * 60
      return min > 1440
        ? `It takes ${time(min)} until the number means something. That’s long. I’d take a larger share, or only look for bigger trouble at first.`
        : min < 30
          ? `After ${time(min)}, you’d already know. Then a smaller share would do, too, and fewer people would notice it if something’s wrong.`
          : `After ${time(min)}, the difference is clear and no longer luck. Whoever says after ten minutes that it looks good has only seen luck. So I’d write down the time before we begin.`
    },
    plan: wire(
      'Old app:0:0|New app:0:1|Front door:1:0|Old payment:2:0|Table:3:0|New payment:2:1|Switch:1:1|Counter:3:1',
      '0>2 the old way|1>2 can do both|2>3 99 of 100|3>4 writes both columns|2>5 1 of 100|5>4 writes both columns|6>5 off in a second|5>7 every payment',
      [6, 7],
    ),
    steps: [
      [
        'The table first, and it can do both',
        'The table gets the new columns before anything else happens, and nobody needs them yet. Then the old payment writes into both, and a small program fills in the older rows. The front door still understands the old app. It’ll have to do that for a long time, because four of ten people don’t update.',
        5,
        4,
      ],
      [
        'The new way, with one of 100',
        'The new payment runs next to the old one. The front door decides who goes where, by the number of the customer, so nobody jumps back and forth. The new one writes both columns, too. If we go back, the old one finds everything. And each payment carries a number that may only be used once. If it arrives a second time, nothing happens.',
        6,
        6,
      ],
      [
        'A switch that isn’t in the app',
        'The new app can do both ways, and asks the server which one it should take. So we can turn it off for everybody within seconds, without a store and without an update. If the server doesn’t answer, it takes the old way.',
        7,
        7,
      ],
      [
        'Count, and let the robot decide',
        'For both ways, we count each minute: failed, paid twice, finished tickets, and how long it took. The limits are written down before we begin. One double payment and it goes off at once. More failures than on the old way, and it goes off, too. If it holds, 1 percent becomes 5, 25 and 100, with a day in between.',
        8,
        8,
      ],
    ],
    looks: [
      table(
        'Payment,Old column,New column/#881 from May,4.20,4.20 EUR (filled in)/#902 old app,2.90,2.90 EUR/#903 new app,2.90,2.90 EUR',
      ),
      fleet('Old way:v1 v1 v1 v1:99 of 100|New way:v2:1 of 100', 'By customer, not by chance'),
      code(
        'way = ask_server("payment", customer)\nif way == "new":\n    pay_new(number_once)\nelse:            # also if nobody answers\n    pay_old(number_once)',
        [0, 3],
        'The app asks, and the server decides',
      ),
      columns('Day 1:1|Day 2:5|Day 4:25|Day 7:100', '%', 'Only if the count of the day before was fine'),
    ],
    twists: [
      {
        name: 'All green, less money',
        ask: 'Day 2, 5 percent. No errors at all, everything’s green. But the people on the new way buy 3 percent fewer tickets.',
        weak: 'That can be the weather. There are no errors.',
        strong:
          'The weather is the same for both groups, so it’s not that. I’d turn it off and then look. No errors and fewer tickets, that often means that somebody can’t even get to the point where something could fail. I’d split it by phone. If it’s one model that sells nothing, the button is probably outside the screen. That’s why I’d count finished tickets and not only errors.',
        at: [7, 1],
        look: columns(
          'Phone A:100|Phone B:101|Phone C:61',
          '%',
          'Finished tickets, compared with the old way',
        ),
      },
      {
        name: 'Going back on day 5',
        ask: 'On day 5, at 25 percent, you have to go back. By now, more than a million payments were made the new way. What happens to those?',
        weak: 'We’d copy back the table from the day before.',
        strong:
          'Under no circumstances, all payments of a day would be gone. And we don’t have to. The new way has written both columns the whole time, so the old one reads that million as if it were its own. We turn the switch, and that’s it. That’s what the double writing was for. I’d only stop it when nobody wants to go back anymore, and that’s some weeks later.',
        at: [4, 5],
        look: table(
          'Payments since day 1,The old way can read them/written into both,all of them/only the new column,none!!',
        ),
      },
      {
        name: 'Only a setting',
        ask: 'It works, we’re at 100. A colleague wants to change the limit for the maximum price. That’s only a number on the server, so off it goes to everybody.',
        weak: 'A setting isn’t code. That’s fine.',
        strong:
          'For the nine million phones, it makes no difference whether it was code or a number. If the number’s wrong, nobody can buy anything, and everywhere at the same time. Some of the largest outages of the last years were such small files. So a setting rides the same way: in the repository, checked, first for 1 percent, then with a break. It only takes ten minutes longer.',
        at: [6, 0],
        look: jobs('the limit+:0 €|check!:a typo?<the limit|1%-<check|all-<1%'),
      },
    ],
    more: [
      [
        'When may the old way go?',
        'When hardly anybody uses it, and I’d look that up and not guess. Then a note in the old app, a date, and some weeks later, the end. For payments, I’d rather keep it for a year than lock somebody out at a bus stop.',
      ],
      [
        'Why not two full copies and a lever?',
        'For the server, that would work. But a lever moves everybody at once, and here, I want to risk one of 100. And the phones don’t follow a lever anyway.',
      ],
      [
        'What do you tell customer support?',
        'Before we begin: who’s in the first cabin, and how to recognize it. They get a button to put a customer back on the old way. They’ll hear about trouble that no counter shows.',
      ],
    ],
    sheet: cheat(
      'Bring up something dangerous',
      'Table: Add first, take away much later|Both: Old and new write both columns|Once: Each payment has a number, used once|Who: By customer, not by chance|Switch: On the server, not in the phone|Count: Finished tickets, not only errors|Time: Written down before the ride',
    ),
    model: sim(
      'firstcabin',
      {},
      'Notice a sick version in *95 of 100* cases, within *30 minutes*, and with at most *10* extra guests in trouble.',
      'seen>=95 minutes<=30 hurt<=10',
    ),
  },
  {
    title: 'Two hundred teams, two hundred pipelines',
    brief:
      'Three years ago, we were two teams. Now we’re 200, and each has built its own pipeline. Some release ten times a day, others once a quarter. The board wants the same pipeline for everybody by summer, plus a ranking of the teams. You’d get eight people. How do you go about it?',
    aim: 'Do you build something that people want to use? And do you see what a ranking does to the numbers?',
    asks: [
      [
        'What do the teams complain about?',
        'That the pipeline breaks and only one person understands it. And that every check by the auditors costs them two weeks.',
        'Those are my first two customers’ wishes, and I’d build exactly that.',
      ],
      [
        'What’s the same in all of them?',
        'Test, build, bring it up. Three of four teams use the same two languages.',
        'Then a good template for two languages helps 150 teams.',
      ],
      [
        'Is there something that everybody really must do?',
        'By law: two people for each change, and we have to show what’s running and where it came from.',
        'That’s two rules, not a whole pipeline. Those can be checked by a machine.',
      ],
      [
        'What does the board want to do with the ranking?',
        'See who’s good. And talk to the others.',
        'Then those numbers will look very good very soon. We should talk about that.',
      ],
    ],
    dials: [
      { name: 'Teams', min: 10, max: 400, step: 10, start: 200 },
      { name: 'Days per year each spends on its pipeline', min: 5, max: 60, step: 1, start: 25 },
      { name: 'People who look after the template', min: 1, max: 30, step: 1, start: 8 },
      { name: 'Percent of the teams that use it', min: 5, max: 100, step: 5, start: 60 },
    ],
    math: ([teams, days, people, share]) => {
      const YEAR = 220,
        today = (teams * days) / YEAR,
        saved = today * (share / 100) * 0.7
      return [
        ['Busy with pipelines today', round(today) + ' people'],
        ['Saved by the template', round(saved) + ' people'],
        ['It costs', `${n0(people)} ${people === 1 ? 'person' : 'people'}, ${money(people * 120000)}`],
        ['It pays off from', n0(Math.ceil((people * YEAR) / (days * 0.7))) + ' teams'],
      ]
    },
    say: ([teams, days, people, share]) => {
      const need = Math.ceil((people * 220) / (days * 0.7)),
        have = Math.round((teams * share) / 100)
      return have >= need
        ? `${have} teams use it, and it pays off from ${need}. So it’s worth it, but only because they really use it. That’s my most important number, and I can’t order it. I have to earn it.`
        : `Only ${have} teams use it, and it would take ${need}. Then we’d be an expensive hobby. I’d begin with fewer people and one language, and grow when teams come by themselves.`
    },
    plan: wire(
      'Teams:0:0|Template:1:0|Pipeline:2:0|Summit:3:0|Platform team:1:1|Two rules:2:1|Five numbers:3:1',
      '0>1 three lines|1>2 brings the rest|2>3 the same way up|4>1 looks after it|5>2 kept by the robot|3>6 each ride',
      [1, 5],
    ),
    steps: [
      [
        'A paved road',
        'We build one really good way for the most common language: tests, package, first cabin, way back. A team writes three lines and gets all of it. Nobody has to take it. But whoever does has less work from the first day on. We start with five teams that want to, and sit next to them.',
        5,
        4,
      ],
      [
        'Only two rules for everybody',
        'Two people for each change, and a signed note about where a package comes from. The robot checks both at the door to the summit, no matter how somebody has built it. On the paved road, that’s already done. Next to it, you do it yourself. And the audit reads the notes and doesn’t need two weeks of a team.',
        6,
        5,
      ],
      [
        'Numbers that belong to the teams',
        'Each team sees its own five numbers, over time. No other names next to them. We look at all of them together to find out what’s missing on the road: if reviews take three days everywhere, that’s our next piece of work.',
        7,
        6,
      ],
    ],
    looks: [
      code(
        'jobs:\n  line:\n    uses: ourcompany/road/.github/workflows/python.yml@v3\n    with:\n      app: tickets',
        [2],
        'All that a team has to write',
      ),
      table(
        'What?,On the road,Next to it/Two people,built in,you show it/Signed package,built in,you show it/Tools and language,given,free choice',
      ),
      columns('Write:2|Review:71|Tests:1|Ride:3', ' h', 'All teams together. That’s where the time is'),
    ],
    twists: [
      {
        name: 'Eleven say no',
        ask: 'Eleven teams don’t want to. They say that theirs is better. Do we force them?',
        weak: 'Rules are rules. By summer, all of them have to.',
        strong:
          'I’d visit them. Some of them are right: whoever writes software for a train door needs a different line. As long as they keep the two rules, that’s fine with me. Others have something that we should have, too, so I’d ask if we may take it. And a few just don’t trust us yet. That’s fair, we’ve only been here for four months. If I force them, I’ll never find out which is which.',
        at: [0, 1],
        look: waffle('On the road:78|On their way:16|Their own line:6'),
      },
      {
        name: 'Monday, 200 red teams',
        ask: 'We’ve improved the template on Monday. Since then, nothing works in any team. Everybody’s standing around.',
        weak: 'We’ll repair it as quickly as we can.',
        strong:
          'First back, then repair, like everybody else. And then I’d be ashamed, because we haven’t done what we tell others: we’ve sent something to everybody at once. So the template gets versions. A new one first goes to our own projects, then to five teams that have agreed to it, then to 20 percent. The label `v3` only moves after that. We’re the pipeline for 200 teams, so our pipeline has to be the best one.',
        at: [1, 4],
        look: strip('ours|5 teams|40 teams|everybody', [1], 'day 1|day 2|day 4|day 8'),
      },
      {
        name: 'The top ten',
        ask: 'And the ranking? The board would like to see the ten best teams each month.',
        weak: 'We can do that, the numbers are all there.',
        strong:
          'We could, and in the second month, the numbers would be better and the software wouldn’t. Whoever is measured by the number of rides cuts one into three. Whoever is measured by bad rides doesn’t report them anymore. I’d show the board something else: how the whole company has changed over a year, and what the three largest obstacles are. Those are things that a board can actually do something about.',
        at: [6],
        look: table(
          'If this is rewarded,this is what you get/many rides,the same work in smaller pieces/few bad rides,nobody reports them!!/quick changes,the clock starts later',
        ),
      },
    ],
    more: [
      [
        'What would you show after three months?',
        'Five teams that wouldn’t want to give it back, and one of them tells the story and not me. Plus one number: how long a new team needs until its first ride. Today, that’s three weeks. My goal is one day.',
      ],
      [
        'What are the eight people doing after the first year?',
        'Two answer questions, and that never stops. The others look at where teams lose time and build the next piece. If nobody has questions anymore, either everything’s perfect or nobody uses it. I’d check.',
      ],
      [
        'Who’s on duty when a pipeline breaks at night?',
        'For the road, we are. For what a team has built itself, the team is. That sounds strict, but it’s also the best advertising for the road.',
      ],
    ],
    sheet: cheat(
      'One road for many teams',
      'Road: So good that people take it by choice|Start: One language, five teams that want to|Rules: Few, and a machine checks them|Free: Whoever keeps the rules may build their own|Template: Has versions, and a first cabin|Numbers: For the team, never for a ranking|Success: How many use it, and would miss it',
    ),
    model: sim(
      'fivenumbers',
      {},
      'Ride at least *20 times*, wait less than *a day*, and be back within *an hour* after a bad ride, with at most *3* new habits.',
      'often>=20 wait<=1 hours<=1 habits<=3',
    ),
  },
]

export const cases: Case[] = nice(all)
