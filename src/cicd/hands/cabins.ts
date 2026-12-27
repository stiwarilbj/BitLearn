import { hands, sim, type Page } from '../../read/model.ts'
import { flow, python, shell } from '../../run/model.ts'
import { app, file, ready, wind } from '../made.ts'

// Sixty-four small changes to the notice board, and number 45 also touches the timetable
const week = Array.from({ length: 64 }, (_, i) => {
  const words = ['New photo for the summit', 'Nicer buttons', 'A sign for dogs', 'Colder white', 'Typo'],
    mistake = i === 44 ? '\n' + file('cable.py', 'def last_cabin(month):\n    return "17:00"') : ''
  return `@on main by=${['Emre', 'Jonna', 'Wim'][i % 3]} say=${i === 44 ? 'New signs for the summit' : words[i % 5]}
board.txt=version ${i + 1}${mistake}`
}).join('\n')

export default {
  1933: [
    hands(
      'Hand the note to a robot',
      'One year of Wim’s releases, one per week. Every red mark is a step that went wrong. Tap a step, and a script does it from now on.',
      sim(
        'stickynote',
        {},
        'You have *8 hours* for writing scripts. Get down to *6* rough releases or fewer.',
        'rough<=6 script<=8',
      ),
      'You didn’t need to automate everything. The short, boring steps at the end of a long evening are the ones that go wrong.',
    ),
    hands(
      'Don’t forget number eight',
      'Eight servers, one loop. The last two lines count which version is where. It’s the check that nobody did in 2012.',
      shell(
        `# copy the new app to every server
for n in 1 2 3 4 5 6 7; do         # add 8
  cp new.txt server$n.txt
done

# which version runs how often?
cat server*.txt | sort | uniq -c`,
        'Send the new version to all *eight* servers.',
        '5 6 7; do ~> 5 6 7 8; do',
        '8 version 2',
        'new.txt=version 2\n' +
          Array.from({ length: 8 }, (_, i) => `server${i + 1}.txt=version 1`).join('\n'),
      ),
      'The loop doesn’t get tired. Even better is the last line: it doesn’t trust the loop and looks for itself.',
    ),
  ],
  1934: [
    hands(
      'Three weeks, two pages',
      'Blue lines were changed by Jonna, purple ones by Emre. Red means that both have touched the same line. Choose how long they wait before they put it together.',
      sim(
        'threeweeks',
        {},
        'Both keep writing *3* lines a day. Let no merge have more than *1* clash.',
        'worst<=1 pace>=3',
      ),
      'They write exactly as much as before. The clashes of a single day can be cleared up over a cup of coffee.',
    ),
    hands(
      'Make two changes collide',
      'This is a real little repository on Jonna’s laptop. Emre raises a price on one branch, Jonna raises one on another. Then the two meet.',
      shell(
        `git switch -q -c winter              # Emre's branch
sed -i 's/adult 24/adult 25/' prices.txt   # try bike 9/bike 8
git commit -qam "Winter prices"

git switch -q main                   # Jonna's change
sed -i 's/adult 24/adult 26/' prices.txt
git commit -qam "New prices"

git merge winter
cat prices.txt`,
        'Let Emre change the price for a *bike* instead, and Git needs no help.',
        's/adult 24/adult 25/ ~> s/bike 9/bike 8/',
        '/adult 26\\nchild 12\\ndog 3\\nbike 8/',
        '@laptop\nprices.txt=adult 24\\nchild 12\\ndog 3\\nbike 9',
      ),
    ),
  ],
  1935: [
    hands(
      'Six changes, all of them green',
      'Each of these changes has passed its tests. Let them into the main line one by one, and watch the picture of who calls whom.',
      sim(
        'twogreens',
        {},
        'Turn main red with only *two* changes, but without a conflict in Git.',
        'red>=1 changes<=2',
      ),
      'There are six such pairs in here, and every one of them would have looked fine in a review.',
    ),
    hands(
      'Test it once more after the merge',
      'Two changes ride up. The robot looks at each of them before it’s merged, and both are fine. Does it notice what happens next?',
      flow(
        `name: CI
on: pull_request          # try [pull_request, push]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - run: pytest -q`,
        'Let the robot look at `main` as well, after every push.',
        'on: pull_request ~> on: [pull_request, push]',
        'cannot import name',
        `${file('fares.py', 'def price(age):\n    return 12 if age < 16 else 24')}
${file('test_fares.py', 'import fares\n\ndef test_child():\n    assert fares.price(9) == 12')}
@on fare by=Emre say=Rename price to fare
${file('fares.py', 'def fare(age):\n    return 12 if age < 16 else 24')}
${file('test_fares.py', 'import fares\n\ndef test_child():\n    assert fares.fare(9) == 12')}
@on groups by=Jonna say=Tickets for groups
${file('groups.py', 'from fares import price\n\ndef group(ages):\n    return sum(price(a) for a in ages)')}
${file('test_groups.py', 'from groups import group\n\ndef test_family():\n    assert group([40, 9]) == 36')}
@pull fare
@pull groups +20s
@merge fare
@merge groups +20s`,
      ),
      'The mistake is on main either way. Now you know it after a few seconds, and you know which merge did it.',
    ),
  ],
  1936: [
    hands(
      'Teach it the order',
      'Someone has pushed a change that lets the cable run in a storm. The robot has all five steps, but somebody has mixed them up. Move them until Jonna hears about it.',
      sim('robotday', {}, 'Let the robot tell Jonna that a test has *failed*.', 'told>=1'),
      'Look at step 1 in the beginning: “all good”, although nothing had been tested. A robot that’s green too early is worse than none.',
    ),
    hands(
      'Your first pipeline',
      'Read it from top to bottom. Jonna has pushed a change, and so far nothing happens, because this robot only starts when somebody presses a button.',
      flow(
        `name: CI
on: workflow_dispatch     # try push

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: pip install -q pytest
      - run: pytest -q`,
        'Let it start with every *push*.',
        'on: workflow_dispatch     # try push ~> on: push',
        'assert not True',
        `${app}
@on main by=Jonna say=Run in more wind
${wind.replace('60', '95')}
@push main`,
      ),
      'Red on your very first run, and that’s good news. The robot has found out that the cable would run in a storm.',
    ),
  ],
  1937: [
    hands(
      'What arrives at the end?',
      'Three lines of one step, with the number that each program leaves behind. The tests have failed. Break other commands too, if you like.',
      sim('exitcodes', {}, 'Only the *tests* fail. Make the robot hear about it.', 'heard>=1 tests>=1'),
      'One switch alone doesn’t help. The pipe has to pass on the bad news, and the script has to stop on it.',
    ),
    hands(
      'Green, but not true',
      'Someone wanted to keep the output in a file. Look at the log: one test has failed, and still the step is green.',
      flow(
        `name: CI
on: push

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - name: Test and keep the log
        # shell: bash
        run: pytest -q | tee log.txt
      - run: echo "Up it goes!"`,
        'Take away the `#`, so that GitHub uses a stricter shell.',
        '# shell: bash ~> shell: bash',
        'exit code 1',
        `${app}
@on main by=Jonna say=Run in more wind
${wind.replace('60', '95')}
@push main`,
      ),
      'On GitHub, `shell: bash` turns on `pipefail`. Without this line, only the last program in a pipe counts.',
    ),
  ],
  1938: [
    hands(
      'Eight people and one red light',
      'At ten o’clock, the main line breaks. Each dot is a change that somebody wants to bring in. How long the search will take is something nobody knows in advance.',
      sim(
        'standstill',
        {},
        'The search takes at least *90 minutes*. Keep the lost time below *60 minutes* all the same.',
        'lost<=60 search>=90',
      ),
      'The mistake takes just as long to find. The difference is that seven people don’t have to watch.',
    ),
    hands(
      'Undo it without erasing it',
      'The last commit has turned main red. Take it back on Jonna’s laptop, and run the tests once more.',
      shell(
        `git log --oneline -2
pytest -q --tb=no

# try: git revert --no-edit HEAD
git log --oneline -3
pytest -q --tb=no`,
        'Take back the last commit.',
        '# try: git ~> git',
        '2 passed',
        `@laptop pytest
${app}
@on main by=Emre say=Run in more wind
${wind.replace('60', '95')}`,
      ),
      'The history now has three entries. Emre’s change is still there, and so is the reason why it went back.',
    ),
  ],
  1939: [
    hands(
      'Hunt it down',
      'One of these 64 changes broke the timetable. Tap any of them to run the test there. Everything before the culprit works, everything after it doesn’t.',
      sim('bisectline', {}, 'Find it with at most *6* tests.', 'found>=1 tries<=6'),
      'You can be lucky with a guess. The middle doesn’t need luck: six tests are enough, wherever it hides.',
    ),
    hands(
      'Let Git search for it',
      'The same week in a real repository, with 64 commits. The last one is broken, and the oldest one still works. Give Git a command that can answer, and lean back.',
      shell(
        `git log --oneline | wc -l
git bisect start HEAD HEAD~64
# try: git bisect run pytest -q --tb=no
git bisect reset`,
        'Let `pytest` decide, step by step.',
        '# try: git ~> git',
        'New signs for the summit',
        `@laptop pytest
${file('cable.py', 'def last_cabin(month):\n    return "17:00" if month in [12, 1, 2] else "19:30"')}
${file('test_cable.py', 'from cable import last_cabin\n\ndef test_summer():\n    assert last_cabin(7) == "19:30"')}
board.txt=version 0
${week}`,
      ),
      '“New signs for the summit” doesn’t sound like a timetable. That’s why reading the list wouldn’t have helped.',
    ),
  ],
  1940: [
    hands(
      'Forty changes in one month',
      'The team writes the same forty changes every time, with the same mistakes in them. You decide how they get to the summit. Change one thing at a time and watch the numbers.',
      sim(
        'monthride',
        {},
        'Guests see mistakes for at most *1 hour*, changes wait for at most *1 day*, and the team spends at most *5 hours* on it.',
        'down<=1 wait<=1 team<=5',
      ),
      'Riding daily without a robot costs more than it brings. The three belong together.',
    ),
    hands(
      'The wheel in fifteen lines',
      'A small model of the same idea. Every change is broken with a chance of 5%, and someone has to search through everything that came along.',
      python(
        `CHANGES = 40
BROKEN = 0.05          # one change in twenty

per_release = 40       # try 1

releases = CHANGES / per_release
smooth = (1 - BROKEN) ** per_release

print("Releases:", round(releases))
print(f"Go well: {smooth:.0%}")
print("Suspects if one doesn't:", per_release)
chart([(1 - BROKEN) ** n * 100 for n in range(1, 41)],
      "Goes well (%), by changes per release")`,
        'Put just *one* change into each release.',
        'per_release = 40 ~> per_release = 1 ',
        'Go well: 95%',
      ),
    ),
  ],
} as Record<number, [Page, Page]>
