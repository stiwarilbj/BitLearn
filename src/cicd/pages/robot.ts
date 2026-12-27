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
  folders,
  jobs,
  lengths,
  lesson,
  links,
  page,
  parts,
  race,
  ruler,
  shifts,
  steps,
  story,
  table,
  tiles,
  walk,
} from '../../read/model.ts'

export default {
  1941: lesson(
    [
      page(
        'Somebody has to ring the bell',
        `Our robot sleeps most of the day. It wakes up when something happens in the repository, and what counts as “something” is written at the top of its recipe, behind the word \`on\`.

Such a thing is called an [[event]]. A push is one. So is a new pull request, a tag, a certain time of the day, or a person who presses a button. If nothing in the list fits, the robot doesn’t even turn over in bed.`,
        links(
          'A push to main|A pull request|The tag v1.5.0|Three at night|A button',
          'Test it|Build a release|Look for old libraries|Send it up again',
          '0>0|1>0|2>1|3>2|4>3',
        ),
      ),
      page(
        'Five bells, five reasons',
        `You’ll need more than one of them, because each one answers a question of its own. Here are the five that you’ll meet in nearly every project.`,
        walk(
          'push=Does the main line still work? Usually, you only listen to `main` here.|pull_request=May this change come in? It runs for every new commit in there.|tags=Is this a release? A tag like v1.5.0 marks one.|schedule=Has the world around us changed? Libraries get new versions, even if nobody touches your code.|workflow_dispatch=Does a person want it right now? This one puts a button on the website.',
          (i) =>
            code(
              `on:
  push:
    branches: [main]
    tags: ['v*']
  pull_request:
  schedule:
    - cron: '0 3 * * *'
  workflow_dispatch:`,
              [[1, 2], [4], [3], [5, 6], [7]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The night shift',
        `The line with the five little fields is called [[cron]], after a program from the seventies that has started things at night ever since. From left to right, it says: minute, hour, day, month, day of the week. A star means “any”.

Two things surprise people. The time is UTC, not the time on your wall. And the robot doesn’t come on the dot: at a full hour, half of the world wants something, so your run can be late. Take an odd minute, such as 17.`,
        anatomy('17:minute 17|3:at 3 o’clock|*:any day|*:any month|1:only on Mondays'),
      ),
      page(
        'Too often is a problem, too',
        `If you write \`on: [push, pull_request]\` without any filter, one commit in a pull request can wake the robot twice. Both runs do the same thing, and you wait for both.

A filter for paths helps with changes that can’t break anything. But be careful with it: if a check is required before a merge, and the filter keeps the run from starting, the pull request will wait for an answer that never comes. We’ll meet that one again in unit 3.`,
        table(
          'What has happened,only push,both,both; push only on main/A commit on a branch,1 run,1 run,none/A commit in a pull request,1 run,2 runs,1 run/A merge into main,1 run,1 run,1 run',
        ),
      ),
    ],
    [
      page(
        'One recipe or several?',
        `A repository can have many recipes, and each one has its own bells. Which of these belongs into which file?`,
        parts(
          'stack',
          'ci.yml=Every push to main and every pull request. Quick, and it has to be green.|release.yml=Only for tags. Builds the thing that guests will get.|nightly.yml=Every night. Slow tests, and a look at new versions of all libraries.|again.yml=Only by hand. Sends an older version up again.',
        ),
      ),
    ],
  ),
  1942: lesson(
    [
      page(
        'Nobody has lived here before you',
        `Every job gets its own computer, called a [[runner]]. It’s usually a virtual machine that was switched on a few seconds ago and will be thrown away in a few minutes. There’s an operating system on it and a pile of common tools. Your code isn’t there.

That’s why nearly every job begins with the same line, \`actions/checkout\`. Without it, the robot stands in an empty room and looks for your tests.`,
        steps(
          'A new machine starts|Fetch the code|Install what’s missing|Do the work|The machine is thrown away',
        ),
      ),
      page(
        'It works on my machine',
        `On Jonna’s laptop, everything has been lying around for years: a library from last spring, a file that never made it into the repository, a setting that Jonna no longer remembers.`,
        flip(
          'Jonna’s laptop=All tests are green. They use `prices.csv`, and it’s right there.',
          'An empty room=`No such file: prices.csv`. Jonna has never committed it, and no one else would have noticed until the day of the release.',
          folders(`lift/
  cable.py
  prices.csv  # only here!
  test_cable.py`),
          folders(`lift/
  cable.py
  test_cable.py`),
        ),
      ),
    ],
    [
      page(
        'Rooms of your own',
        `You can also register a computer of your own as a runner, for instance because it has a special graphics card or stands inside your company’s network. It’s called [[self-hosted|self-hosted runner]], and there’s a catch: it isn’t cleaned between two jobs unless you take care of it.

Then you’re back at the old problem, only on another desk. Yesterday’s files make today’s tests green. And if strangers may start jobs there, for example through a pull request in a public project, they’re inside your network. So throw such a machine away after every job, or put it into a container.`,
        compare(
          'Rented room=Fresh every time. You pay by the minute, and you can’t choose the furniture.',
          'Your own room=Quick, special, close to your data. Sweeping is your job.',
        ),
      ),
      page(
        'How do things get from room to room?',
        `If one job builds the cabin and another one tests it, the second job knows nothing about the first. There’s no shared floor. What should survive has to be handed over on purpose.

Whole files travel as an [[artifact]]. For something short, such as a version number, a job can have an [[output]] that other jobs may read.`,
        parts(
          'row',
          'Upload=The first job puts files into a storage, under a name of your choice. That’s the artifact.|Storage=It stays there after both machines are gone, for up to 90 days if you don’t say otherwise.|Download=The second job asks for the same name and gets the same bytes.',
        ),
      ),
    ],
    [
      page(
        'An empty room is a promise',
        `At first, it feels wasteful to begin from zero every time. But look at what you get for it. If a job is green in an empty room, then everything it needs is written down. A new colleague can start on the first day, a burned laptop is only a burned laptop, and in two years, you’ll still know how to build this.

The recipe has become the documentation, and it can’t be outdated, because it runs every day.`,
        cheat(
          'If the room is empty, check',
          'Did you fetch the code? `actions/checkout`|Are the tools installed? `pip install`|Does it need a file from another job? Upload and download|Is a file only on your laptop? `git status` knows it|Does it depend on yesterday? Then it isn’t finished',
        ),
      ),
    ],
  ),
  1943: lesson(
    [
      page(
        'Who has to wait for whom?',
        `Without further instructions, all jobs of a recipe start at the same time, each on its own machine. Often, that’s what you want. The style of the code and the tests have nothing to do with each other.

But you can’t test a cabin that hasn’t been built. For such cases, there’s \`needs\`. It draws an arrow from one job to another: wait until this one is done, and only start if it went well.`,
        jobs(
          'style+:1 min|build+:4 min|small tests+:3 min|browser~:6 min<build|send it up?<style,small tests,browser',
          'Without the arrows, all five would start at once',
        ),
      ),
      page(
        'The longest way through',
        `When will it all be done? Not after the sum of all jobs, and not after the longest one either. You have to follow the arrows and look for the slowest chain. It’s called the [[critical path]], and it alone decides how long you wait.`,
        walk(
          'Style, then up=1 + 1. This chain needs 2 minutes.|Small tests, then up=3 + 1. That’s 4 minutes.|Build, browser, then up=4 + 6 + 1. Here it is: 11 minutes. This is the critical path.|What does that mean?=If the small tests take a minute less, nobody will notice. If the browser tests do, everybody will.',
          (i) =>
            shifts(
              [
                'style:0-1*|tests:0-3|build:0-4|browser:4-10|send it up:10-11*',
                'style:0-1|tests:0-3*|build:0-4|browser:4-10|send it up:10-11*',
                'style:0-1|tests:0-3|build:0-4*|browser:4-10*|send it up:10-11*',
                'style:0-1|tests:0-2|build:0-4*|browser:4-10*|send it up:10-11*',
              ][i],
              'min',
            ),
        ),
      ),
    ],
    [
      page(
        'More arrows, more waiting',
        `People like to write recipes like a story: first the style, then the tests, then the build. It reads well, and it’s slow, because every arrow makes somebody wait. An arrow is only right if the second job really uses something from the first one, or if it would do harm without it.

There’s one good exception. A quick check in front of ten expensive machines saves money, because a missing comma then stops the show after twenty seconds.`,
        compare(
          'Told like a story=17 minutes',
          'Only the needed arrows=11 minutes',
          columns('Style:1|Tests:3|Build:4|Browser:6|Scan:2|Up:1', '', 'One after another'),
          columns('Build:4|Browser:6|Up:1', '', 'The longest chain'),
        ),
      ),
      page(
        'What if a job before you fails?',
        `Then you don’t start. Everything behind a red job is [[skipped]], along the whole chain. That’s the safe choice: a cabin with broken tests must not go up.

It’s worth knowing, because “skipped” is gray and not red. If a job doesn’t run and nobody complains, look at what stands in front of it.`,
        jobs(
          'build+|tests!|browser+<build|pack-<tests,browser|send up-<pack',
          'One red job, and two that never start',
        ),
      ),
    ],
    [
      page(
        'Splitting has a price',
        `Now you could cut everything into thirty tiny jobs. But every job begins in an empty room. It has to start a machine, fetch the code and install the tools, and that takes a minute or so, no matter how little there’s to do.`,
        dial(
          'Jobs',
          [1, 12, 1],
          (n) =>
            `24 minutes of tests in {} jobs, and each of them needs 2 minutes to get ready: you wait for **${+(2 + 24 / n).toFixed(1)} minutes** and pay for ${24 + 2 * n}. ${n < 3 ? 'There’s a lot to gain here.' : n < 7 ? 'Still worth it.' : 'By now, another machine saves you almost nothing.'}`,
          (n) => columns(`You wait:${+(2 + 24 / n).toFixed(1)}|You pay for:${24 + 2 * n}`, ' min'),
        ),
      ),
    ],
  ),
  1944: lesson(
    [
      page(
        'The same sixty packages, every time',
        `An empty room has a downside. Each run fetches the same libraries from the internet, unpacks them, and throws them away five minutes later. With forty runs a day, that’s forty times the same sixty packages.

A [[cache]] is a pantry between the runs. At the end of a run, a folder is packed into a box and gets a label. The next run asks for this label, and if there’s such a box, it unpacks it. That takes seconds.`,
        lengths(
          'From the internet:90|From the pantry:4',
          's',
          'Getting ready for the tests (rounded, a middle-sized Python project)',
        ),
      ),
      page(
        'The label decides everything',
        `A box is never changed again. If the label exists, you get exactly what was put in, and nothing new is packed. So the label has to say what’s inside. The trick is to take the list of your packages and make a short [[fingerprint]] of it: if one character changes, so does the fingerprint.`,
        flip(
          'Always the same label=The first run packs a box called “pip”. Next month, there’s a new library, but the label is taken. So every run fetches the new one again.',
          'A label with a fingerprint=When the list changes, the label changes. Nobody finds a box, everything is fetched once, and a new box is packed.',
          code('key: pip', [0]),
          code("key: pip-${{ hashFiles('requirements.txt') }}", [0]),
        ),
      ),
    ],
    [
      page(
        'Almost right is good enough',
        `You’ve added one library to a list of sixty. The fingerprint is new, so there’s no box. Do you really have to fetch all sixty?

No. With \`restore-keys\`, you say: if you can’t find this exact label, take the newest box that begins like it. It has 59 of 60 packages, the installer notices what’s missing, and at the end a new box is packed.`,
        code(
          `- uses: actions/cache@v5
  with:
    path: ~/.cache/pip
    key: pip-\${{ hashFiles('requirements.txt') }}
    restore-keys: pip-`,
          [3, 4],
          'First the exact label, then the closest one',
        ),
      ),
      page(
        'What belongs in the pantry, and what doesn’t',
        `Keep things that you can fetch again at any time, but that take long. If the box is gone tomorrow, the run must still work, only more slowly. And it will be gone at some point: GitHub throws out boxes that nobody has asked for in a week, and starts with the oldest ones when there are more than 10 GB.`,
        parts(
          'grid',
          'Downloaded packages=Yes. That’s the classic.|Compiled parts=Yes, if the label contains everything that they were made of.|Your finished app=No. Another job needs exactly this one. That’s an artifact.|Test results=Better not. A cached “green” hides the next mistake.|Passwords=Never. Other branches and pull requests can read the box.',
        ),
      ),
    ],
    [
      page(
        'When a cache lies',
        `A cache promises that the box holds the same thing that you’d get otherwise. If the label forgets something, for example the version of Python, the promise is broken: the compiled parts are from 3.13, and the job runs with 3.14. Then you get mistakes that no one can explain, and that disappear on a laptop.

If a run behaves strangely, empty the pantry first. If that helps, don’t celebrate. Look for what’s missing on the label.`,
        cheat(
          'A good label',
          'The system: `runner.os`, since a Windows package doesn’t help on Linux|The tool: The version of Python, Node or the compiler|The list: The fingerprint of the lock file|Not the commit: No box would ever fit twice|To start over: Put a `v2-` in front of it',
        ),
      ),
    ],
  ),
  1945: lesson(
    [
      page(
        'One recipe, twelve kitchens',
        `The cable car’s app runs on three tablets in the stations, on Jonna’s Mac and on a Windows computer in the office, with four versions of Python between them. “It works” is a statement about one of these kitchens.

You could copy the job eleven times. Or you write it once, put a list next to it, and the robot fills in the blanks. It’s called a [[matrix]].`,
        table(
          'System,3.11,3.12,3.13,3.14/Linux,job 1,job 2,job 3,job 4/Windows,job 5,job 6,job 7,job 8/macOS,job 9,job 10,job 11,job 12',
        ),
      ),
      page(
        'It multiplies, so be careful',
        `Every line that you add to a matrix is multiplied with all the others. Three systems times four versions is twelve. Now add two databases.`,
        dial(
          'Lists',
          '1|*2|3|4',
          (n) =>
            `With {} ${n === 1 ? 'list' : 'lists'}, you get **${[4, 12, 24, 72][n - 1]} jobs**: ${['four versions', 'four versions on three systems', 'the same with two databases', 'and all of that in three languages'][n - 1]}. ${['Nobody will mind.', 'It’s all right, if they run side by side.', 'Do guests really have all of these?', 'More than most accounts may run at the same time. GitHub stops you at 256.'][n - 1]}`,
          (n) =>
            columns(
              `Versions:4${n > 1 ? '|× systems:12' : ''}${n > 2 ? '|× databases:24' : ''}${n > 3 ? '|× languages:72' : ''}`,
            ),
        ),
      ),
    ],
    [
      page(
        'What breaks where?',
        `Why does the same code fail in another kitchen? It’s rarely something deep. These four come up again and again, and three of them are about files.`,
        tiles(
          'Capital letters=`Prices.csv` and `prices.csv` are the same file on a Mac, but two different ones on Linux.|Paths=Windows writes folders with a backslash and has drives like `C:`.|Line endings=Windows ends lines with two characters, the others with one.|Versions=`itertools.batched` has existed since Python 3.12, not a day longer.',
        ),
      ),
      page(
        'Stop at the first red one?',
        `A matrix has a switch that often surprises people. It’s called \`fail-fast\`, and it’s on by default: as soon as one kitchen burns, all the others are stopped.`,
        choose(
          'fail-fast: true|fail-fast: false',
          [
            'With {}, you save minutes. Good for pull requests, where one red light is enough to know that there’s work to do.',
            'With {}, everybody cooks until the end. You see at once that only Windows is broken, and not the whole world. Good for nights and releases.',
          ],
          (i) =>
            i
              ? jobs('Linux+|Windows!|macOS+|Linux, 3.14+')
              : jobs('Linux+|Windows!|macOS-:stopped|Linux, 3.14-:stopped'),
        ),
      ),
    ],
    [
      page(
        'Twelve is a lot, two may be enough',
        `Most mistakes depend on one thing: only on the system, or only on the version. For these, you don’t need every combination. Test each system once and each version once. That’s a diagonal through the table, and it finds nearly as much as the full square.

A common setup: the newest and the oldest version on Linux for every pull request, and the whole square once a night.`,
        table(
          'System,3.11,3.12,3.13,3.14/Linux,every time,at night,at night,every time/Windows,at night,at night,at night,at night/macOS,at night,at night,at night,at night',
        ),
      ),
    ],
  ),
  1946: lesson(
    [
      page(
        'The cable that ran all night',
        `For one of the tests, the robot switches on a practice cable: a small motor in the workshop. Then it tests, then it switches the motor off again. That went well for weeks.

Until a test failed. The robot saw red and stopped, as it should. Step four never ran, and in the morning, Wim found the motor still running. It smelled a bit burnt.`,
        jobs(
          'switch it on+|test the ride!<switch it on|switch it off-<test the ride',
          'The third step never came',
        ),
      ),
      page(
        'Four little words',
        `Every step has an invisible condition: only if everything before it went well. You can replace it with another one, by writing \`if\`.`,
        choose(
          'success()|failure()|always()|!cancelled()',
          [
            '{} is the one that’s always there, even if you don’t write it. One red step, and it’s over.',
            '{} only runs after something has gone wrong. Good for messages and for logs that you’d like to read.',
            '{} runs no matter what, even if somebody has canceled the run. Made for sweeping the floor.',
            '{} runs on good days and on bad days, but lets you stop it. A good choice for test reports.',
          ],
          (i) =>
            jobs(
              [
                'test!|next step-<test',
                'test!|send a message+<test',
                'test!|switch it off+<test',
                'test!|write a report+<test',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Where to sweep',
        `The cleaning step belongs into the same job as the mess, because only this machine knows what it has started. If the machine is thrown away afterward anyway, you don’t need to delete your files. What needs cleaning are the things outside: a rented server, a test database, a motor in the workshop.

And what if the machine itself dies? Then even \`always()\` doesn’t help. So give such things a date on which they vanish by themselves. It’s your second net.`,
        story(
          'In the step=Clean up right after the work, if all goes well.|In the job=`if: always()`, for red days and canceled runs.|Outside=A nightly job removes everything older than a day, whoever has left it behind.',
        ),
      ),
      page(
        'Don’t wait forever',
        `Sometimes, a step doesn’t fail and doesn’t finish either. It waits for a server that never answers. On GitHub, a job may do this for six hours before somebody pulls the plug, and you pay for all of them.

One line prevents it. Look at how long a job usually takes, and double it.`,
        race(
          'Usually:6|With a limit:12|Without a limit:360',
          'min',
          'How long a job that hangs keeps a machine busy',
        ),
      ),
    ],
    [
      page(
        'Who needs to know?',
        `A message for every run is soon a message that nobody reads. Green runs need no message, since that’s how it should be. And if a branch turns red, only its owner cares.

If \`main\` turns red, though, it concerns everybody. That one belongs in the team’s chat, with the name of the change, the step that broke, and a link.`,
        branch(
          'What has turned red?{a branch~Only its owner;main~The whole team;the night run~Whoever is on duty}',
        ),
      ),
    ],
  ),
  1947: lesson(
    [
      page(
        'A new sentence on the bill',
        `Emre changes one sentence on the bill. The robot gets up, tests the wind sensor, the cabins, the timetable, the screens and the website, and reports after forty minutes: all green. What a surprise.

As long as a project is small, testing everything is the best idea. It’s simple, and it can’t miss anything. But when several apps and libraries live in one repository, a so-called [[monorepo]], most of the work has nothing to do with the change.`,
        folders(`arven/
  bills/  # changed
  tickets/
  wind/
  cabins/
  screens/
  website/`),
      ),
      page(
        'Down the list, up the tree',
        `Which parts can a change break? Itself, of course. And everything that uses it, and everything that uses those. Parts are connected by a [[dependency graph]], and the change climbs up along its lines.`,
        walk(
          'bills=Nobody uses it. Only bills has to be tested.|weather=The screens use it. So test weather and screens.|money=Tickets use it, the app and the bills use tickets, and the website uses the app. One small file, five parts to test.|The settings of the robot=Everything. If the recipe itself changes, trust nothing.',
          (i) =>
            jobs(
              [
                'tickets|bills~<tickets|app<tickets|website<app',
                'wind|weather~<wind|cabins<wind|screens~<weather,cabins',
                'money~|tickets~<money|bills~<tickets|app~<tickets|website~<app',
                'wind~|money~|cabins~<wind|tickets~<money|screens~<cabins|website~<tickets',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'How does the robot find out?',
        `First it asks Git which files are different, compared with \`main\`. Then it looks up which part each file belongs to. Then it follows the lines. Tools such as Bazel, Nx, Turborepo and Pants do all of this for you, and they remember results: a part that has already been tested in exactly this state isn’t tested again.

You can also write it yourself, with a few lines of Python. The next step is nice: a job can print a list, and a matrix can read it. So the robot decides during the run how many machines it needs.`,
        steps(
          'Which files are different?|Which parts do they belong to?|Who uses these parts?|Start one job for each of them',
        ),
      ),
      page(
        'The two ways to be wrong',
        `If you test too much, you lose time. If you test too little, you lose trust, and that’s far more expensive. So when in doubt, test more.

The graph only knows what somebody has written down. If the website reads a file from the ticket folder without saying so, there’s no line, and the robot walks past it. That’s why many teams test only what’s needed in a pull request, and everything once more on \`main\` or at night.`,
        compare(
          'Tested too much=You wait ten minutes longer.',
          'Tested too little=A mistake gets through, and everybody trusts the green light.',
          jobs('bills~|wind+:for nothing|screens+:for nothing'),
          jobs('money+|tickets!:not tested<money'),
        ),
      ),
    ],
    [
      page(
        'Is it worth it for you?',
        `Not always. This is a machine of its own that somebody has to look after. Do the simple things first, and come back here when they aren’t enough.`,
        dial(
          'Minutes for all tests',
          '3|8|*25|120',
          (t) =>
            `Your tests take {} minutes, and there are 40 changes a day. If half of the work can be skipped, you save **${(t * 20) / 60 < 2 ? t * 20 + ' minutes' : +((t * 20) / 60).toFixed(1) + ' hours'} of machine time a day**. ${{ 3: 'Leave it. Test everything.', 8: 'A cache and a few more machines will do.', 25: 'Now it’s getting interesting.', 120: 'You can’t live without it.' }[t]}`,
          (t) => columns(`Everything:${t}|Only what’s needed:${t / 2}`, ' min'),
        ),
      ),
    ],
  ),
  1948: lesson(
    [
      page(
        'Forty-one minutes',
        `The recipe of the cable car has grown over two years. Everybody has added something, nobody has taken anything away. Now it takes 41 minutes, and people have found ways around it. They push in the evening and look the next morning. They collect three changes, because it isn’t worth it for one.

You know what that means: large cabins, seldom. The slow robot has quietly undone everything from unit 1.`,
        ruler('A glance:1|Coffee:10|Our robot:41|The next morning:960', 'min', true),
      ),
      page(
        'Why ten?',
        `Ten minutes is an old rule of thumb, and there’s no law of nature behind it. It’s about people. After a push, you can read your mail, get a coffee, or look over your change once more. After ten minutes or so, you begin with something else, and then a red light means that you have to go back.`,
        dial(
          'Minutes until the answer',
          '2|*10|20|40',
          (t) =>
            `After {} minutes, ${{ 2: '**you’re still sitting there.** You’ll mend it at once.', 10: '**you’re just coming back** from the kitchen. Fine.', 20: '**you’ve started on something else**, and now you have two things in your head.', 40: '**you’ve forgotten that you asked.** The red light waits until somebody happens to look.' }[t]}`,
          (t) => columns(`This run:${t}|Runs in a morning:${Math.floor(240 / t)}`),
        ),
      ),
    ],
    [
      page(
        'Measure first',
        `Before you change anything, look at where the time goes. Most people guess “the tests”, and it’s often something else: a tool that is installed again and again, an image that is built from scratch, or a queue in which your job waits for a free machine.

GitHub shows the times for each step. Write them down once, sort them, and begin at the top.`,
        shifts(
          'set up:0-7*|small tests:7-16|build:16-23*|style:23-25|browser tests:25-39*|pack:39-41',
          'min',
        ),
      ),
      page(
        'In which order?',
        `The cheap things first, and the ones that make others possible. If you split the recipe into jobs before you have a cache, every new job installs everything again, and you’ve hardly won anything.`,
        walk(
          'Keep things=Packages, compiled parts, the layers of an image. Half a day of work, and it pays off in every job.|Take away arrows=What doesn’t need to wait shouldn’t wait.|Split the longest one=Four machines for the browser tests, each with a quarter of them.|Do less=Throw out tests that nobody believes, and skip what the change can’t touch.|Buy speed=Quicker machines cost money, but no work. Do it whenever you like.',
          (i) =>
            columns(
              [
                'Before:41|After:31',
                'Before:31|After:21',
                'Before:21|After:12',
                'Before:12|After:8',
                'Before:8|After:5',
              ][i],
              ' min',
              'Roughly, for our recipe',
            ),
        ),
      ),
    ],
    [
      page(
        'One more trick, almost for free',
        `Jonna pushes, sees a typo, and pushes again a minute later. Now two runs are on their way, and nobody will ever look at the first one.

With \`concurrency\`, runs get the name of a group, and only the newest one in it goes on. Be careful with releases, though. There, you’d rather wait than cancel something halfway up the mountain.`,
        cheat(
          'A quick recipe',
          'Rooms: Fetch, install from the pantry, start|Arrows: Only where something is really needed|Order: Quick checks first|Splitting: The longest job, not the easiest one|Waiting: `timeout-minutes` for all of them|Old runs: `cancel-in-progress`, but not for releases',
        ),
      ),
    ],
  ),
}
