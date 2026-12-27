import {
  anatomy,
  branch,
  cheat,
  choose,
  code,
  compare,
  crate,
  flip,
  folders,
  jobs,
  lesson,
  page,
  parts,
  ride,
  shifts,
  story,
  table,
  talk,
  term,
  tiles,
  walk,
} from '../../read/model.ts'

export default {
  1957: lesson(
    [
      page(
        'Tested in May, built in June',
        `In the valley, the robot builds the app and tests it. Everything is green. Nine days later, somebody presses “Release”, and another robot fetches the same code and builds the app once more, this time for the guests.

Same code, so it’s the same app. Isn’t it? In those nine days, a library has published a new version. The second robot took that one. What’s at the summit now has never been tested by anybody.`,
        ride(
          'Valley:builds and tests|Summit:builds again',
          '0.04 blue maps 4.1|0.5 blue maps 4.1|0.97 coral maps 4.2!',
          'The code hasn’t changed. The cabin has.',
        ),
      ),
      page(
        'What else goes into it?',
        `Your code is only one ingredient. Go through the others, and ask of each one: would it be the same in nine days?`,
        parts(
          'stack',
          'Your code=Yes. The commit has a number, and behind that number, nothing ever changes.|The libraries=Only if you’ve written down the exact versions. “The newest one” is something else every week.|The system below=The box \`node:24-slim\` is repaired again and again, under the same name.|The tools=The robot’s machine gets a new compiler or a new packer once in a while.|The surroundings=The date, the name of the machine, a setting that somebody has changed since then.',
        ),
      ),
    ],
    [
      page(
        'Send the thing, not the recipe',
        `There’s a simple way out. Build it once, right at the beginning. What comes out is a file, and it’s called an [[artifact]]. The tests check this file, the practice station runs this file, and the guests get this file.

How do you know that it’s the same one? By its [[fingerprint]]. A program reads all the bytes and turns them into a number with 64 characters. If a single byte is different, the number is a completely different one.`,
        term(
          '~/lift',
          '$ sha256sum valley/cabin.tar summit/cabin.tar\n9bc45c2bf916…c3e5a4d32  valley/cabin.tar\n9bc45c2bf916…c3e5a4d32  summit/cabin.tar',
          [1, 2],
        ),
      ),
      page(
        'Two ways up',
        `Look at the arrows in both plans. In one of them, each station begins from the code again. In the other one, a single package walks through all of them.`,
        flip(
          'Three builds=Each one takes four minutes, and each one could turn out a little different. A green light only counts for the cabin next to it.',
          'One build=Four minutes, once. Each green light counts for the same cabin, and on the way up, the lights add up.',
          jobs('build+|test+<build|again!<test|summit?<again', 'What’s tested isn’t what rides up'),
          jobs('build+|test+<build|practice+<test|summit?<practice', 'Built once, then only carried'),
        ),
      ),
    ],
    [
      page(
        'Where do the cabins wait?',
        `Between two stations, the package needs a place to stay. For a few hours, the artifacts of the robot are enough. For longer, there’s a [[registry]]: a store that only takes packages and hands them out again, for example for container images.

Never overwrite anything there. Each package keeps its number, and the last ten or so stay on the shelf. You’ll be glad about it in the next unit: if something goes wrong at the summit, the way back is already built.`,
        cheat(
          'One cabin, all the way',
          'Build: Once, right after the commit|Name: The number of the commit, so you can find the code|Test: The package, not the code next to it|Store: In a registry, and never overwrite|Move up: The same file, compared by its fingerprint|Keep: The last ten, for the way back',
        ),
      ),
    ],
  ),
  1958: lesson(
    [
      page(
        'Emre wants to be sure',
        `Jonna has packed the app, and the package is on its way. Emre is careful and thinks: I’ll pack the same commit myself and compare. If the fingerprints match, nobody has slipped anything in.

They don’t match. Emre opens both packages and looks at each file. Every one of them is the same, letter by letter. So where does the difference come from?`,
        term(
          '~/lift',
          '$ sha256sum jonna.tar emre.tar\n28b9311d8ddd…  jonna.tar\n720bb0ddbc31…  emre.tar\n$ diff -r jonna/ emre/ && echo "same files"\nsame files',
          [1, 2, 4],
        ),
      ),
      page(
        'What sticks to a package',
        `A package holds more than the files. The packer writes little notes next to them, and most of these are about the packing and not about the content. Tap a note.`,
        parts(
          'row',
          'Time=When the file was last changed. A fresh copy of the code was “changed” just now. In practice, this is the most common reason.|Order=The system hands out the files in the order in which they happen to lie on the disk.|Owner=The name of whoever packed it: jonna here, runner there.|Path=Some compilers write the full folder into the program, for example \`/home/jonna/lift\`.|Chance=A random name for a temporary file, or a list that’s sorted differently each time.',
        ),
      ),
    ],
    [
      page(
        'Leave nothing to chance',
        `If the same code always becomes the same bytes, that’s called a [[reproducible build]]. It sounds difficult, but mostly it’s housekeeping: whatever differs from time to time gets a fixed value, or stays out.

For the time, people have agreed on something. The setting \`SOURCE_DATE_EPOCH\` holds one moment, usually that of the commit, and many tools use it instead of the clock. For everything else, the packer has switches.`,
        code(
          'tar --sort=name \\\n    --mtime="@$SOURCE_DATE_EPOCH" \\\n    --owner=0 --group=0 --numeric-owner \\\n    -cf cabin.tar src/',
          [0, 1, 2],
          'Order, time and owner are the same for everybody now',
        ),
      ),
      page(
        'And what comes from outside?',
        `Your own files are sorted now. But the build also fetches libraries, and there the next surprise is waiting. How do you ask for them?`,
        choose(
          'the newest one|version 4.1.0|version 4.1.0 with its fingerprint',
          [
            'You ask for {}. You get whatever is there today. In a year, it’s **something else**.',
            'You ask for {}. That’s much better. You trust that nobody ever puts another file behind this number.',
            'You ask for {}. If the file isn’t **exactly** the one that you’ve tested, the build stops. A lock file writes this down for all of them.',
          ],
          (i) =>
            code(
              ['maps', 'maps==4.1.0', 'maps==4.1.0 \\\n    --hash=sha256:9bc45c2bf916e0adb8f35a22…'][i],
              [0],
            ),
        ),
      ),
    ],
    [
      page(
        'Who needs that?',
        `If you build once and carry the package up, you could live without it. Still, it’s worth some effort, for three quiet reasons.

Somebody else can check you: they build the same commit, and if the number is the same, nobody was at it on the way. The project behind Debian Linux does this for its packages. Your cache gets better, because what hasn’t changed has the same fingerprint. And in three years, when an old version needs a small repair, you can still build it.`,
        tiles(
          ':shield: Check=Two people build it, independently of each other. If the numbers match, neither of the machines has added anything.|:memory: Save time=Same number, so the station already has it. Nothing has to be sent or tested again.|:calendar: Come back=The version of 2023, plus one line. And nothing else has changed.',
        ),
      ),
    ],
  ),
  1959: lesson(
    [
      page(
        'Three numbers and a promise',
        `Behind every number like 4.1.2 is a small agreement, called [[semantic versioning]]. The last number goes up if something was repaired. The middle one, if something new was added and the old things still work. And the first one, if something that you may rely on has changed.

So from 4.1.2 to 4.1.3 you can sleep well. From 4 to 5, you’d better read the notes first.`,
        anatomy(
          '4:Something old works differently now. Read first|.: |1:Something new, and the old things still work|.: |2:Something was repaired, nothing else',
        ),
      ),
      page(
        'How far may it go?',
        `When you list a library, you also say how far it may move without asking you. In Python, it looks like this. Other languages have other signs for the same idea.`,
        choose(
          'maps == 4.1.2|maps ~= 4.1.2|maps ~= 4.1|maps >= 4.1',
          [
            '{} takes this one and no other. Repairs don’t come in, unless you change the line.',
            '{} takes repairs: 4.1.3, 4.1.9. Nothing new, and nothing breaking.',
            '{} takes everything up to the next big step. For most libraries, that’s a good middle.',
            '{} takes whatever comes. Even version 9, about which nobody knows anything yet.',
          ],
          (i) =>
            table(
              [
                'New version,Comes in?/4.1.3,no/4.6.0,no/5.0.0,no',
                'New version,Comes in?/4.1.3,yes/4.6.0,no/5.0.0,no',
                'New version,Comes in?/4.1.3,yes/4.6.0,yes/5.0.0,no',
                'New version,Comes in?/4.1.3,yes/4.6.0,yes/5.0.0,yes!!',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The wish and the receipt',
        `“At least 4.1” is a wish. What you really got is on the receipt. Tools like \`npm\`, \`uv\` or \`cargo\` write such a receipt by themselves. It’s called a [[lock file]], and it holds the exact version of every library, even of those that came along with others.

Put both files into the repository. Then Jonna, Emre and the robot all get the same thing, today and in half a year. If the receipt is missing, everybody goes shopping alone.`,
        compare(
          'The wish=pyproject.toml. You write it, and it says how far things may move.',
          'The receipt=uv.lock. The tool writes it, and it says what was really in the bag.',
          code('maps ~= 4.1\nmail ~= 2.0', []),
          code('maps 4.6.0\nmail 2.4.0\nknot 1.4.2', []),
        ),
      ),
      page(
        'Small steps, or one big jump?',
        `With a receipt, nothing moves behind your back anymore. But then somebody has to move it on purpose. A robot can do this: it looks for new versions and opens a pull request for each.`,
        flip(
          'Once a year=Forty updates on one day. Something breaks, and any of the forty could be the reason. So next year, nobody wants to do it, and it’ll be sixty.',
          'Every week=One or two small pull requests. The tests say yes or no to each of them. If one is red, you know which one, and the old version simply stays.',
          jobs('40 updates!|somewhere…?<40 updates', 'One big jump'),
          jobs('maps+|mail+|knot!|pay+', 'One step at a time'),
        ),
      ),
    ],
    [
      page(
        'A promise isn’t a proof',
        `Version numbers are written by people. They mean it when they say “only a small repair”. But if thousands of others use a library, somebody relies on every little thing in it, even on its mistakes. For that somebody, the repair is a break.

So treat the number as a hint. It tells you how carefully to look, not whether to look at all. The last word belongs to your own tests. Many teams also let a new version lie around for a few days before they take it. By then, others have found the worst.`,
        table(
          'Step,What the number says,What you do/4.1.2 to 4.1.3,sleep well,let the tests decide/4.1 to 4.6,probably fine,tests and a look at the notes/4 to 5,something breaks,plan an hour for it/0.3 to 0.4,anything can happen,like a big step',
        ),
      ),
    ],
  ),
  1960: lesson(
    [
      page(
        'Same label, other box',
        `Your recipe says \`uses: arven-tools/changed-files@v4\`. That’s practical: the owner of the tool sticks the label v4 onto the newest box again and again, and you always get the latest repairs.

But whoever can move the label can also stick it onto something else. In March 2025, that happened to a popular tool for GitHub Actions, used by more than 23,000 repositories. Somebody got hold of it and moved nearly all of its labels to a box that wrote the keys of the robots into their logs. The recipes in all those projects hadn’t changed by a single letter.`,
        table(
          'Day,Your recipe says,The label is on,What it does/Monday,v4,8e5e7e5,lists the files/Friday,v4,c0ffee6!!,writes your keys into the log!!',
        ),
      ),
      page(
        'A name or a fingerprint',
        `There are two ways to ask for a box. You can ask for what’s written on it, or for what’s inside.`,
        flip(
          'By its label=Short, easy to read, and it moves. You trust everybody who may touch the label, today and in future.',
          'By its fingerprint=Long and ugly. But this number was made from the content. If somebody changes one byte, it’s another number, and your recipe doesn’t find it.',
          crate(
            'changed-files',
            'You wrote=@v4|Inside=whatever is behind it!',
            'A label is stuck on',
            'coral',
          ),
          crate(
            'changed-files',
            'You wrote=@8e5e7e5c12d9…|Inside=exactly this',
            'A fingerprint is made of the content',
            'mint',
          ),
        ),
      ),
    ],
    [
      page(
        'It’s the same everywhere',
        `Tools for the robot aren’t the only things with labels. A container image has a tag, and a tag can be moved. In \`python:3.13-slim\`, there’s a repaired system every few weeks, and that’s even what you want, just not without knowing about it.

A library in a public store is better off. On PyPI and npm, nobody can upload a different file under a number that has already been used. GitHub now offers the same for releases, if the owner turns it on.`,
        table(
          'What you use,Can it move?,The name that can’t/tool@v4,yes,@ and the number of the commit/python:3.13-slim,yes,@sha256: and 64 characters/maps==4.1.0 from PyPI,no,add its hash to be sure/a script from a web page,any time!!,save a copy and check it',
        ),
      ),
      page(
        'How to read such a line',
        `With a fingerprint, a line in the recipe looks unfriendly at first. Tap its parts, and it turns out to be quite polite.`,
        parts(
          'row',
          'arven-tools=Who has made it. Is that somebody you’d give your keys to? Because that’s what you’re doing.|/changed-files=The name of the tool, so the name of a repository.|@8e5e7e5…=The number of one commit, written out in full with all 40 characters. A short one could be ambiguous.|# v4.2.1=A comment for people. The robot that takes care of updates reads it, too, and changes both together.',
        ),
      ),
    ],
    [
      page(
        'Nailed down, but not forgotten',
        `A fingerprint has one disadvantage: it doesn’t move for good things either. If the tool has a hole and it’s repaired, you still use the old box. So let a robot suggest new fingerprints, and give each new box a few days to lie there. The bad ones are usually found quickly.

And before you add a tool, ask whether you need it at all. If it saves you four lines of shell, write the four lines. Nobody can move the label on those.`,
        cheat(
          'Things from strangers',
          'Fewer: Four lines of your own beat a tool|Nail down: The full fingerprint, with the version as a comment|Update: By a robot, one pull request each|Wait: A few days before you take something new|Enforce: GitHub can refuse recipes without fingerprints|Limit: Give the job only the rights it needs',
        ),
      ),
    ],
  ),
  1961: lesson(
    [
      page(
        'The same cabin, another place',
        `The cabin that rides to practice and the one that rides to the guests should be the same. But they can’t do exactly the same thing. During practice, the tickets go into a practice database, and nobody pays real money.

So something has to be different. If it’s in the code, you need two versions of the code, and then it’s two cabins again. It has to come from outside, like a sign that hangs at the station. The cabin reads it when it arrives.`,
        table(
          'Sign,Practice,Summit/DATABASE,practice.db,guests.db/PAYMENTS,play money,real money/MAILS_TO,Emre,the guest',
        ),
      ),
      page(
        'Three places for an address',
        `Where do you write down which database it is? All three of these work. Only one of them still works well with the third station.`,
        choose(
          'In the code|During the build|At the start',
          [
            '{}: \`if station == "summit"\`. The code knows all the stations by name. For each new one, you have to change it, test it and release it.',
            '{}: the address is baked in. That’s three packages for three stations, and the tests have only seen one of them.',
            '{}: the app asks its surroundings. **One package** for everybody. A new station needs a new sign and no new cabin.',
          ],
          (i) =>
            jobs(
              [
                'one cabin+|knows 3 places!<one cabin',
                'build A+|build B+|build C+|tested+<build A',
                'one cabin+|sign 1+<one cabin|sign 2+<one cabin|sign 3+<one cabin',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'What’s a sign, and what isn’t?',
        `Not everything belongs on a sign. “Children pay half until they’re 16” is a rule of the app. It’s the same everywhere, it needs a test, and it belongs in the code.

A good question to ask is: would this be different at another station? If yes, it’s a setting. If no, it’s code. And if it has to stay secret, then it’s neither. That’s the next lesson.`,
        tiles(
          ':home: Settings=The address of the database, the language of the station, how many guests at once. They come from outside.|:letters: Code=Prices, rules, texts. The same at each station, tested, with a history.|:key: Secrets=Passwords and keys. They come from outside, too, but nobody may read them by the way.',
        ),
      ),
      page(
        'What if the sign is missing?',
        `At the new summit, somebody has forgotten the sign for the database. The app starts and finds nothing. What should it do? Being helpful is not always a good idea.`,
        flip(
          'It helps itself=No address? Then it takes \`practice.db\`. The app is green, the guests buy tickets, and all of them land in the practice book. On Monday, somebody empties it.',
          'It stops=No address? Then it says so and doesn’t start. The old version stays up, somebody hangs up the sign, and two minutes later, everything’s fine.',
          code('db = os.environ.get("DATABASE",\n                    "practice.db")', [1]),
          code('db = os.environ["DATABASE"]\n\n# KeyError: DATABASE', [0, 2]),
        ),
      ),
    ],
    [
      page(
        'A sign can bring down a mountain',
        `Settings look harmless. No code, no tests, one line in a form, and it counts at once and everywhere. That’s why they’re behind so many bad days. In July 2019, a single new rule went to all the machines of Cloudflare at the same time, and a large part of the web was gone for 27 minutes.

So treat a sign like code. Put it into a repository, let a second person look at it, and hang it up at one station first. The robot can check it as well: is each sign there, and is the number a number?`,
        folders(
          'settings/\n  practice.yml # play money\n  summit.yml * needs a second pair of eyes\n  README.md # what each sign means\nsrc/\n  app.py # knows no station by name',
        ),
      ),
    ],
  ),
  1962: lesson(
    [
      page(
        'Just for five minutes',
        `Jonna is trying out the payments. The key for it is long, and it’s in a mail. So: into the code with it, only for a moment, it works, commit, push, lunch. After lunch: oh no. Quickly take it out again, commit, push.

The newest version of the file is clean now. But Git is a history book. The page with the key is still in it, and everybody who has the repository has the whole book.`,
        term(
          '~/lift',
          '$ grep k_live pay.py\n$ git log -p | grep k_live\n-KEY = "k_live_4zQ7…"\n+KEY = "k_live_4zQ7…"',
          [2, 3],
        ),
      ),
      page(
        'Who finds it first?',
        `If the repository is public, you aren’t alone with your mistake. There are programs that look through every new commit in the world, all day long. Researchers have put keys there on purpose and watched.`,
        walk(
          'After 1 minute=In one experiment, that’s how long it took until somebody tried the key for the first time.|After 5 minutes=In another one, strangers were already renting computers with it, to make money on somebody else’s bill.|After a day=You notice it, delete the line, and feel better. The key still works.|After four years=Of the keys that were found in public in 2022, 64 percent still worked in January 2026. Nobody had switched them off.',
          (i) =>
            shifts(
              [
                'Key:0-1 out there',
                'Key:0-1 ;1-5! used',
                'Key:0-1 ;1-24! still works',
                'Key:0-0.1 ;0.1-4! still works',
              ][i],
              ['min', 'min', 'h', 'years'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'First the lock, then the broom',
        `The first idea is always to delete it. It’s the wrong one, or at least not the first. You can’t get back what others have already copied. But you can make it worthless.

So make a new key, give it to the app, and switch the old one off. That’s called [[rotation|key rotation]]. Then look at whether somebody has used the old one in the meantime. And only then tidy up, if you still want to. Practice the first part before you need it: a key that nobody dares to change is the most dangerous one.`,
        branch(
          'A key got out{now~New key, old one off{then~Has anybody used it?{yes~Get help;no~Good}};later~Clean the history}',
        ),
      ),
      page(
        'The favorite hiding places',
        `Most keys don’t get out through the code itself. Tap the places where people find them again and again, usually years later.`,
        parts(
          'grid',
          'In the log=Somebody prints all the settings to look for a mistake. GitHub hides known secrets behind ***, but not if they’ve been changed a little, for example cut in two.|In the image=The key was only there for one step of the build, and it was deleted in the next one. Each step is a layer of its own, and the layer is still there.|In the package=The file \`.env\` was in the folder, and the packer took everything.|In the browser=What a web page knows, each visitor knows. A key in JavaScript is a published key.|In the chat=“Can you send me the password real quick?” It’ll still be there in five years, and you can search for it.',
        ),
      ),
    ],
    [
      page(
        'Where a key belongs',
        `The robot does need keys. They’re in a store of their own, for example under “Secrets” in the settings of the repository. You can put something in and replace it, but not read it. The recipe only knows the name.

Give each key to the one step that needs it, not to the whole job. The tests don’t need the key for the payments. And turn on the check that looks at each push and refuses it if there’s something in it that looks like a key. It has saved many lunches.`,
        code(
          'steps:\n  - run: pytest\n  - run: python3 release.py\n    env:\n      PAY_KEY: ${{ secrets.PAY_KEY }}',
          [4],
          'The tests don’t see it. Only the last step does',
        ),
      ),
    ],
  ),
  1963: lesson(
    [
      page(
        'The key that’s everywhere',
        `The robot has to open the door to the summit. So three years ago, somebody made a key and put it into the settings of the repository. And into those of the other one. And onto the old laptop, for emergencies.

Who has it by now? Nobody knows. That’s why nobody dares to change it either: something would stop working, and you’d find out what by the phone calls.

What if there were no key at all? Nobody could lose it, and nobody would have to change it.`,
        compare(
          'A key in the settings=Works for years, from everywhere. If it gets out, you may never find out.',
          'A key on demand=Made for one job, gone after an hour. There’s nothing to steal in the settings.',
          shifts('Key:0-36! valid|Used:3-4;20-21', 'months'),
          shifts('Key:3-4 ;20-21 |Used:3-4;20-21', 'months'),
        ),
      ),
      page(
        'How does a robot prove who it is?',
        `Like a guest with a letter of introduction. GitHub knows which recipe is running right now, and the cloud trusts GitHub’s signature. This is called [[OIDC]], and it goes like this.`,
        walk(
          'A letter, please=The job asks GitHub: “Please confirm who I am.” It’s only allowed to do that if the recipe says \`id-token: write\`.|Signed=GitHub writes: “This is the repository arven/lift, environment production.” It signs it, and the letter is valid for a few minutes.|At the door=The cloud checks the signature. Then it compares the text with your rule: who may do what?|A key that melts=If it fits, the job gets a key that lasts for an hour at most. After that, it’s only a row of letters.',
          (i) =>
            talk(
              [
                'Robot: Who am I? I need it in writing.',
                'GitHub: Repository arven/lift, environment production. Signed, GitHub.',
                'Robot: Here’s my letter.|Cloud: The signature is real, and your name is on my list.',
                'Cloud: Here’s a key. It’s good until 4:50.|Robot: That’s plenty.',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The most important line',
        `Everybody with a GitHub account can get such a letter, a real one with a real signature. It just has other names in it. So the signature alone is worth nothing. Your rule has to look at who it’s about, and that’s in the line called \`sub\`, the subject.

Write it as narrow as possible. A star at the wrong place turns the door into a revolving one. And look at a real letter before you write the rule: if the job runs in an environment, the subject names that and not the branch. Newer repositories have numbers in it, too.`,
        code(
          '{\n  "iss": "https://token.actions.github…",\n  "aud": "cloud.arven.example",\n  "sub": "repo:arven/lift:environment:production",\n  "exp": 1798390200\n}',
          [3],
          'A letter from GitHub: from whom, for whom, about whom, until when',
        ),
      ),
      page(
        'How narrow is narrow enough?',
        `The rule compares the subject with a pattern. Tap the pattern to change it, and see who would get in with it.`,
        choose(
          'repo:*|repo:arven/*|repo:arven/lift:*|repo:arven/lift:environment:production',
          [
            '{} lets in **everybody** on GitHub. This has really happened to companies, and it’s hard to notice, since everything works.',
            '{} lets in everything that belongs to you, even the little test project from last summer.',
            '{} lets in this one project, but from any branch. Whoever may open a pull request here gets to the summit.',
            '{} lets in only the release. And who may start that one is decided by the rules of the environment.',
          ],
          (i) =>
            table(
              'Who asks,Gets a key?/a stranger’s project,1/our snow report,2/a pull request here,3/the release,4'.replace(
                /[1-4]/g,
                (d) => (d === '4' ? 'yes' : +d > i ? 'yes!!' : 'no'),
              ),
            ),
        ),
      ),
    ],
    [
      page(
        'Not every key opens every door',
        `The second half is just as important: what may you do with the key? The robot that brings up new cabins doesn’t have to delete the database. If it can, then one day it will, by mistake or because somebody has taken it over.

This idea has an old name, [[least privilege]]. It’s also true for the key that every job gets from GitHub anyway, the \`GITHUB_TOKEN\`. Begin the recipe with “may only read”, and give the one job that needs more exactly that.`,
        table(
          'Job,May read the code,May write packages,May go to the summit/test,yes,no,no/build,yes,yes,no/deploy,yes,no,yes',
        ),
      ),
    ],
  ),
  1964: lesson(
    [
      page(
        '“Do we use that?”',
        `In December 2021, a hole became known in Log4j, a small Java library that writes log lines. It was in an enormous number of programs. That night, thousands of teams asked the same simple question: do we use that? Many needed days for the answer.

It was so hard because hardly anybody had chosen it. It came along with something that came along with something else. What they were missing was a list of all parts, like the one on a package of cookies. For software, it’s called an [[SBOM]].`,
        crate(
          'tickets, build 8e5e7e5',
          'pay=3.1.0|maps=4.1.0|knot=1.3.0, came with maps!|Python=3.13.9|Debian=13',
          'A list of parts. The hole is in something that nobody ordered',
        ),
      ),
      page(
        'Layer by layer',
        `How deep does the list have to go? Tap from the outside to the inside. The further in, the fewer people know about it.`,
        parts(
          'nest',
          'The system below=Debian with a few hundred packages. They came with the base image.|What libraries bring=knot is in here. You’ll find it in the lock file and nowhere else.|Your libraries=The six that you’ve chosen. You know their names.|Your code=You’ve written it. This is the smallest part of the cabin.',
        ),
      ),
    ],
    [
      page(
        'Who built it, and from what?',
        `The list says what’s inside. It doesn’t say where the cabin comes from. So the robot adds a second note: built from this commit, with this recipe, on this machine, at this time. That’s the [[provenance]].

A note alone could be written by anybody. That’s why the robot signs it, with a key that melts right after. Now each station can ask two questions before it lets a cabin in. Is the seal real? And does it say that our robot has built this, from our main line?`,
        crate(
          'tickets, build 8e5e7e5',
          'Built from=arven/lift, commit 8e5e7e5|Recipe=release.yml on main|Built by=GitHub’s robot|Signed=yes, and written down in public',
          'A signed note about where it comes from',
          'mint',
        ),
      ),
      page(
        'How far do you go?',
        `You don’t have to do everything at once. The levels of [[SLSA]] describe a sensible order, and each step answers another question.`,
        walk(
          'Nothing=Somebody built it somewhere. If something’s wrong with it, you can only believe each other.|Level 1: a note=The build writes down where the package comes from. That helps against mistakes, but anybody could fake it.|Level 2: signed=A robot on a hosted machine builds it and signs the note. Now you’d notice if somebody changed the package afterward.|Level 3: sealed off=The runs can’t influence each other, and the recipe itself never gets to see the key for the signature. Even a bad step in your own pipeline can’t fake the note.',
          (i) =>
            crate(
              'cabin.tar',
              [
                'Built from=nobody knows!|Signed by=nobody!',
                'Built from=commit 8e5e7e5|Signed by=nobody!',
                'Built from=commit 8e5e7e5|Signed by=the robot',
                'Built from=commit 8e5e7e5|Signed by=the robot|Key=out of reach',
              ][i],
              '',
              ['coral', 'sun', 'blue', 'mint'][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Ready for the ride',
        `Notes and seals sound like paperwork. But a robot writes all of it in a few seconds, for each build, and most of the time nobody looks at it. It’s for that one night. In the European Union, the list will be a duty for many products soon, from December 2027.

You now have one cabin, built once, with a number, a list and a seal. It has no secrets inside, and it reads the signs at each station. Everything’s ready in the valley. So how do you get it up there while two thousand guests are riding?`,
        story(
          'Built once=One package, one fingerprint, for all the stations.|Nailed down=Libraries, tools and images by exact version.|Nothing secret=Settings at the station, keys that melt.|Labeled=What’s inside, who built it, and a seal.',
          (i) =>
            code(
              ['sha256:9bc45c2bf916', 'maps==4.1.0', 'DATABASE=guests.db', 'signed: arven/lift'][i],
              [0],
            ),
        ),
      ),
    ],
  ),
}
