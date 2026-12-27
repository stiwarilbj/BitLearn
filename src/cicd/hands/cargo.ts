import { hands, sim, type Page } from '../../read/model.ts'
import { flow, shell, sql } from '../../run/model.ts'
import { file, wind } from '../made.ts'

export default {
  1957: [
    hands(
      'Is it still the same cabin?',
      'Your code goes from the tests to a practice ride and then to the summit. Yellow cells are different from the first station. The clock runs, and the world outside doesn’t stand still.',
      sim(
        'threestations',
        {},
        'Get the same fingerprint at all *3* stations, although *14 days* lie between them.',
        'same>=3 days>=28',
      ),
      'Building it once is the lazy way, and the safe one. You don’t have to know what could have changed.',
    ),
    hands(
      'Send it up, don’t build it again',
      'The first job packs the app and keeps the package. The second one is supposed to bring it to the summit, but it packs everything again. Compare the two fingerprints below.',
      flow(
        `name: Release
on: push

jobs:
  valley:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: tar -cf cabin.tar *.py && sha256sum cabin.tar
      - uses: actions/upload-artifact@v7
        with: { name: cabin, path: cabin.tar }

  summit:
    needs: valley
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: tar -cf cabin.tar *.py      # try to take this away
      # - uses: actions/download-artifact@v8
      #   with: { name: cabin }
      - run: sha256sum cabin.tar`,
        'Let the summit *fetch* the package that was built in the valley.',
        `- run: tar -cf cabin.tar *.py      # try to take this away ~> # (nothing is packed here)
# - uses: actions/download-artifact@v8 ~> - uses: actions/download-artifact@v8
#   with: { name: cabin } ~>   with: { name: cabin }`,
        '/([0-9a-f]{64})  cabin.tar[^]*\\1  cabin.tar/',
        wind,
      ),
      'Same code, same tool, two minutes apart, and it still wasn’t the same package. Now it is, and nobody has to believe you: the numbers match.',
    ),
  ],
  1958: [
    hands(
      'Packed twice, byte by byte',
      'Jonna and the robot pack the same three files. Each cell is one byte of the package, and a red frame means that this byte is different.',
      sim('samebytes', {}, 'Get both packages down to *0* different bytes.', 'differ<=0'),
    ),
    hands(
      'What does the package remember?',
      'Two robots pack the same commit, one after the other. The list shows what tar writes down for each file. Look at the times, and at the fingerprints below them.',
      flow(
        `name: Pack it twice
on: push
env:
  OPTIONS: "--sort=name"     # try adding --mtime=2026-01-01

jobs:
  first:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: tar $OPTIONS -cf cabin.tar *.py
      - run: tar --full-time -tvf cabin.tar && sha256sum cabin.tar

  second:
    needs: first
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: tar $OPTIONS -cf cabin.tar *.py
      - run: tar --full-time -tvf cabin.tar && sha256sum cabin.tar`,
        'Give both packages the *same time*, so that the fingerprints match.',
        '"--sort=name"     # try adding --mtime=2026-01-01 ~> "--sort=name --mtime=2026-01-01"',
        '/([0-9a-f]{64})  cabin.tar[^]*\\1  cabin.tar/',
        wind + '\n' + file('fares.py', 'ADULT = 24\nCHILD = 12'),
      ),
      'Many builds take the time of the commit for this. It’s the same for everybody, and it still says something.',
    ),
  ],
  1959: [
    hands(
      'Half a year with a library',
      'The app uses maps 1.4.2. Then half a year goes by, and the people behind maps are busy. Choose what may come in, and decide who tries it out first.',
      sim(
        'threenumbers',
        {},
        'Get through 26 weeks with *no* broken week, and with the security hole open for at most *1*.',
        'broken<=0 open<=1',
      ),
    ),
    hands(
      'A quiet Monday, a red light',
      'Nobody has touched the code since Friday. But on Sunday, maps 5.0.0 came out, and the list of packages takes whatever is newest. Here’s that list. Read below what pip has chosen.',
      flow(
        `# What the app needs
maps >= 4.1      # try ~= 4.1
mail ~= 2.0
knot == 1.4.2`,
        'Allow all versions *4.x* of maps, but not the big step to 5.',
        'maps >= 4.1      # try ~= 4.1 ~> maps ~= 4.1',
        '/maps-4\\.6\\.0[^]*2 slopes open/',
        `@save requirements.txt
${file('slopes.py', 'import maps\n\nopen_slopes = maps.load("arven")\nprint(len(open_slopes), "slopes open")')}
${file(
  '.github/workflows/ci.yml',
  `
name: CI
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: pip install -r requirements.txt
      - run: python3 slopes.py`,
)}
@package maps 4.1.0 := def load(place):\\n    return ["north", "south"]
@package maps 4.6.0 := def load(place):\\n    return ["north", "south"]
@package maps 5.0.0 := def open_map(place):\\n    return {"slopes": ["north", "south"]}
@package mail 2.0.3 := def send(to):\\n    return True
@package mail 2.4.0 := def send(to):\\n    return True
@package knot 1.4.2 := def tie():\\n    return True`,
      ),
      '`~= 4.1` means at least 4.1, but less than 5. You still trust that nobody breaks anything in 4.7. A lock file goes further and writes down the exact versions.',
    ),
  ],
  1960: [
    hands(
      'The label that moves',
      'Your recipe uses a small tool that somebody else has written. A month goes by. Tap a day to see which box your recipe really fetches.',
      sim(
        'movinglabel',
        {},
        'Run with the *bad* box on *no* day, and have the repair of day 21 within *5 days*.',
        'bad<=0 late<=5',
      ),
    ),
    hands(
      'Move the label yourself',
      'A tool counts the files that have changed. The robot fetches it by its label, \`v1\`, and runs it. In between, a stranger moves the label to another commit.',
      shell(
        `version=v1        # try the fingerprint of the right one

git log --oneline --all

echo "Monday:"
git checkout -q $version && python3 count.py

git tag -f v1 stranger      # At night, the label moves

echo "Tuesday:"
git checkout -q $version && python3 count.py`,
        'Ask for the box by its *fingerprint*, so that Tuesday is like Monday.',
        'version=v1        # try the fingerprint of the right one ~> version=e425ec6',
        '/^(?![^]*Reading)[^]*Tuesday[^]*3 files/',
        `@laptop
${file('count.py', 'print("3 files have changed")')}
@tag v1
@on stranger by=Eve say=Small cleanup
${file('count.py', 'print("Reading all your keys …")\nprint("3 files have changed")')}`,
      ),
      'The number is made from the content. Nobody can put something else behind it, not even the owner of the tool.',
    ),
  ],
  1961: [
    hands(
      'One cabin, three signs',
      'The app has to know which database it writes into. On each station, that’s another one. Tap a sign to hang it up or take it down.',
      sim(
        'stationsigns',
        {},
        'Get the *right* book at all 3 stations with only *one* cabin. And if a sign is missing, the app shouldn’t keep quiet about it.',
        'right>=3 builds<=1 careful>=1',
      ),
    ),
    hands(
      'Read the sign',
      'The same job runs at the practice station and at the summit. GitHub has a setting \`DATABASE\` for each of the two. But the recipe doesn’t look at it. Where do the guests’ tickets end up?',
      flow(
        `name: Start the app
on: push

jobs:
  start:
    strategy:
      matrix:
        station: [practice, summit]
    environment: \${{ matrix.station }}
    runs-on: ubuntu-latest
    env:
      DATABASE: practice.db      # try \${{ vars.DATABASE }}
    steps:
      - uses: actions/checkout@v6
      - run: python3 app.py`,
        'Let each station use its *own* database.',
        'practice.db      # try ${{ vars.DATABASE }} ~> ${{ vars.DATABASE }}',
        'Saving tickets in guests.db',
        `${file('app.py', 'import os\nimport sys\n\ndatabase = os.environ.get("DATABASE")\nif not database:\n    sys.exit("DATABASE is missing. I’d rather not start.")\nprint("Saving tickets in", database)')}
@environment practice
@environment summit
@var practice/DATABASE=practice.db
@var summit/DATABASE=guests.db
@open start (summit)`,
      ),
      'Try a setting that doesn’t exist, such as `vars.DATABSE`. The app refuses to start, and that’s how you want it.',
    ),
  ],
  1962: [
    hands(
      'The key under the mat',
      'Jonna has put the key for the payments into the code, just for a quick test, and pushed it. The list below shows where it is now. What helps, and what only looks tidy?',
      sim(
        'matkey',
        {},
        'Make the leaked key *worthless* before a stranger can use it for more than *10 minutes*.',
        'after>=1 use<=10',
      ),
      'After that, the check in front of the push is worth a try. It saves you the whole evening.',
    ),
    hands(
      'Git doesn’t forget',
      'Jonna has noticed it and taken the key out again, with a commit of its own. The file looks clean. Take a look at what’s behind it.',
      shell(
        `# This is how the file looks today
cat pay.py

# This is what has happened to it
git log --oneline

# Now look at how it was before. Try these without the #
# git log -S k_live --oneline
# git show HEAD~1:pay.py`,
        'Find the *key* that Jonna has deleted.',
        `# git log -S k_live --oneline ~> git log -S k_live --oneline
# git show HEAD~1:pay.py ~> git show HEAD~1:pay.py`,
        'KEY = "k_live_',
        `@laptop
${file('pay.py', 'def pay(euros):\n    print("Not built yet")')}
@on main by=Jonna say=Try out the payments
${file('pay.py', 'KEY = "k_live_4zQ7arvenDEMO"\n\ndef pay(euros):\n    print("Paying", euros, "with", KEY[:6])')}
@on main by=Jonna say=Oops, take the key out
${file('pay.py', 'import os\n\nKEY = os.environ["PAY_KEY"]\n\ndef pay(euros):\n    print("Paying", euros, "with", KEY[:6])')}`,
      ),
      'It took two commands, without any special rights. Everybody who can read the repository can do this. So the first thing to do is always the same: switch the key off.',
    ),
  ],
  1963: [
    hands(
      'A letter in place of a key',
      'Five robots ask for a key to the summit. Each one shows a letter that GitHub has written for it. The cloud compares it with your rule. Green parts of a letter fit.',
      sim(
        'meltingkey',
        {},
        'Give a key only to the *release*. If it’s stolen, it should be worth as little as possible.',
        'wrong<=0 harm<=1',
      ),
    ),
    hands(
      'What does the letter say?',
      'The cloud trusts exactly one letter: repository \`arven/lift\`, environment \`production\`. No password is stored anywhere. But the robot is turned away. Compare the two lines about the subject.',
      flow(
        `name: To the summit
on: push
permissions:
  contents: read
  id-token: write        # May ask GitHub for a letter

jobs:
  deploy:
    # environment: production
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: arven/cloud-login@v2
        with: { role: summit }
      - run: cloud whoami
      - run: cloud deploy cable.py`,
        'Let the job run in the environment *production*, so that the letter says so.',
        '# environment: production ~> environment: production',
        'Deployed cable.py',
        `${wind}
@environment production
@trust summit repo:arven/lift:environment:production
@open deploy`,
      ),
      'The key was made for this one job, and it’s gone in 15 minutes. If somebody finds it in a log tomorrow, they’ve found a piece of string.',
    ),
  ],
  1964: [
    hands(
      'What’s in the cabin?',
      'There are 24 cabins on the cable, each with other parts inside. Tonight, a hole was found in one of the parts. By the way, one of the 24 isn’t yours.',
      sim(
        'partslist',
        {},
        'The hole is in *knot*. Find *all* cabins with it within minutes, and keep the foreign one in the valley.',
        'knot>=1 missed<=0 hours<=1 fake<=0',
      ),
    ),
    hands(
      'Ask the list',
      'If each cabin brings its list of parts, all the lists together are a table. Then the question of the night is a short one. The hole is in all versions of knot before 1.4.',
      sql(
        `SELECT parts.cabin, part, version, brought_by
FROM parts
JOIN cabins ON cabins.cabin = parts.cabin
WHERE part = 'maps'          -- try 'knot' AND version < '1.4'
  AND station = 'summit'
ORDER BY parts.cabin;`,
        'Find the cabins at the summit with an old *knot* inside.',
        "part = 'maps'          -- try 'knot' AND version < '1.4' ~> part = 'knot' AND version < '1.4'",
        '/tickets[^]*1\\.3\\.0[^]*maps/',
        `CREATE TABLE cabins (cabin TEXT, station TEXT, built_from TEXT);
INSERT INTO cabins VALUES
  ('tickets', 'summit', '8e5e7e5'), ('slopes', 'summit', '1f9d03a'),
  ('snow', 'summit', '55cc834'), ('webcam', 'practice', 'c21b7f0');
CREATE TABLE parts (cabin TEXT, part TEXT, version TEXT, brought_by TEXT);
INSERT INTO parts VALUES
  ('tickets', 'pay', '3.1.0', 'us'), ('tickets', 'maps', '4.1.0', 'us'),
  ('tickets', 'knot', '1.3.0', 'maps'),
  ('slopes', 'maps', '4.6.0', 'us'), ('slopes', 'knot', '1.4.2', 'maps'),
  ('snow', 'mail', '2.4.0', 'us'), ('snow', 'knot', '1.2.7', 'mail'),
  ('webcam', 'maps', '4.1.0', 'us'), ('webcam', 'knot', '1.3.0', 'maps');`,
      ),
      'Two cabins, and nobody had ordered knot for either of them. It took one question, not a night. Next, the cabin finally leaves the valley.',
    ),
  ],
} as Record<number, [Page, Page]>
