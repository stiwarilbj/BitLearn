import { hands, sim, type Page } from '../../read/model.ts'
import { flow } from '../../run/model.ts'
import { app, file, ready, wind } from '../made.ts'

export default {
  1941: [
    hands(
      'A day in Arven',
      'Seven things happen today. For a green frame, the robot has to wake up exactly as often as it should. Your choices write the file on the left.',
      sim('whowakes', {}, 'Get all *7* events right.', 'right>=7'),
      'Without a filter for the branch, the pull request wakes the robot twice, and Jonna’s first tries do as well.',
    ),
    hands(
      'Let it sleep through a typo',
      'Two pushes to `main`: Wim has corrected a word in the README, and Jonna has changed the code. Only one of them can break anything.',
      flow(
        `name: CI
on:
  push:
    branches: [main]
    # paths-ignore: ['**.md']
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - run: pytest -q`,
        'Take away the `#`, so that texts don’t wake the robot anymore.',
        '# paths-ignore ~> paths-ignore',
        '/no run[^]*success/',
        `${app}
README.md=Welcom to Arven
@on main by=Wim say=Fix a typo
README.md=Welcome to Arven
@push main
@on main by=Jonna say=Be more careful with wind
${wind.replace('60', '55')}
@push main`,
      ),
      'If a push touches a text and some code, the robot still wakes up. It only sleeps if all changed files are on the list.',
    ),
  ],
  1942: [
    hands(
      'What lies on the floor?',
      'Two jobs: one builds a cabin, the other gives it a push. At the moment, nothing is in the recipe, and yet the cabin rides. How can that be?',
      sim(
        'emptyroom',
        {},
        'Let a *new* cabin ride, with *empty rooms* and at most *4* steps.',
        'new>=1 fresh>=1 steps<=4',
      ),
    ),
    hands(
      'Hand it over',
      'The first job makes a file, the second one wants to read it. They run on different machines, so somebody has to carry it over.',
      flow(
        `name: Cabin
on: push

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - run: echo "a green cabin" > cabin.txt
      - uses: actions/upload-artifact@v7
        with: {name: cabin, path: cabin.txt}

  ride:
    needs: build
    runs-on: ubuntu-latest
    steps:
      # - {uses: actions/download-artifact@v8, with: {name: cabin}}
      - run: cat cabin.txt`,
        'Let the second job fetch the package first.',
        '# - {uses ~> - {uses',
        'success in',
        '@open ride',
      ),
      'Look at the first job in the beginning: it was green, and the file existed. Just not here.',
    ),
  ],
  1943: [
    hands(
      'Cut the arrows',
      'Six jobs in a long row. Tap two of them, one after the other, to cut the arrow between them or to tie a new one. The bars below show who works when.',
      sim(
        'wiring',
        {},
        'Get everything done in *11 minutes*, and let no job start before the thing it needs is there.',
        'minutes<=11 early<=0',
      ),
      'Now take away one machine after the other. With two, you wait one minute longer. With one, the arrows don’t matter at all.',
    ),
    hands(
      'Take away an arrow',
      'Four jobs, one behind the other. The tests in the browser really need the finished app. But do they need the style check?',
      flow(
        `name: CI
on: push

jobs:
  style:
    runs-on: ubuntu-latest
    steps: [{run: sleep 40}]
  build:
    needs: style          # try []
    runs-on: ubuntu-latest
    steps: [{run: sleep 90}]
  browser:
    needs: build
    runs-on: ubuntu-latest
    steps: [{run: sleep 120}]
  up:
    needs: [style, browser]
    runs-on: ubuntu-latest
    steps: [{run: echo "Up it goes!"}]`,
        'Let `build` start at once, without waiting for anybody.',
        'needs: style  ~> needs: []  ',
        '/success in 3m/',
      ),
      'The job at the end still waits for both. A red style check would still stop the ride, but it doesn’t hold up anybody else.',
    ),
  ],
  1944: [
    hands(
      'Label the boxes',
      'Twelve runs in one week. After every fourth, the list of packages changes. Decide what’s written on the boxes, and what happens if the right one isn’t there.',
      sim(
        'pantry',
        {},
        'Get all twelve runs ready in at most *210 seconds*, with no more than *3* boxes on the shelf.',
        'seconds<=210 copies<=3',
      ),
    ),
    hands(
      'The second run is quicker',
      'Two pushes, two minutes apart. The step for Python can take care of the pantry on its own. It makes the label from `requirements.txt`.',
      flow(
        `name: CI
on: push

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v6
        with:
          python-version: '3.13'
          # cache: pip
      - run: pip install -r requirements.txt
      - run: pytest -q`,
        'Switch on the pantry for `pip`.',
        '# cache: pip ~> cache: pip',
        'Cache restored',
        `${app}
requirements.txt=pytest==9.1.1\\nmaps==4.1.0
@package maps 4.1.0 mb=380
@push main
@on main by=Jonna say=Be more careful with wind
${wind.replace('60', '55')}
@push main
@open test Run pip`,
      ),
      'The first run is as slow as before, since somebody has to fill the box. It pays off from the second one on.',
    ),
  ],
  1945: [
    hands(
      'Twelve kitchens and four mistakes',
      'Every cell is a job: one system with one version of Python. The letters are mistakes that show up there. Tap a cell to leave it out, or to bring it back.',
      sim('twelvecooks', {}, 'Find all *4* mistakes for at most *3 cents* per run.', 'found>=4 cost<=3'),
      'Two kitchens are enough here, because no mistake needs a special combination. If you suspect one, cook in all twelve at night.',
    ),
    hands(
      'Does it work with older versions?',
      'Four guests fit into a cabin, and `batched` cuts the queue into groups of four. It’s a nice little helper from Python’s own toolbox. How old is it?',
      flow(
        `name: CI
on: push

jobs:
  test:
    strategy:
      fail-fast: false
      matrix:
        python: ['3.13']      # add '3.11'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v6
        with: {python-version: '\${{ matrix.python }}'}
      - run: pip install -q pytest
      - run: pytest -q`,
        'Test with Python *3.11* as well.',
        "['3.13'] ~> ['3.13', '3.11']",
        "cannot import name 'batched'",
        `${file('cabins.py', 'from itertools import batched\n\ndef fill(guests):\n    return list(batched(guests, 4))')}
${file('test_cabins.py', 'from cabins import fill\n\ndef test_six_guests():\n    assert len(fill("ABCDEF")) == 2')}`,
      ),
      'One line in the list, one more job. The version numbers stand in quotation marks, because 3.10 without them would be the number 3.1.',
    ),
  ],
  1946: [
    hands(
      'Four different days',
      'Choose when each of the last three steps should run. The table shows four kinds of days, and an orange frame means that a step runs when it shouldn’t, or the other way around.',
      sim(
        'sweeper',
        {},
        'Switch off the cable every time, and only bother Jonna if there’s something to repair. *No* orange frames.',
        'wrong<=0',
      ),
    ),
    hands(
      'The motor is still running',
      'A test fails today, so the last step is skipped. Look at the final line: this is what Wim finds in the morning.',
      flow(
        `name: Ride
on: push

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: |
          echo "The motor is running"
      - name: Test the ride
        run: |
          echo "The brake is too slow"
          exit 1
      - name: Switch off the motor
        # if: always()
        run: echo "The motor is off"`,
        'Make sure that the motor gets switched off on *bad* days, too.',
        '# if: always ~> if: always',
        'The motor is off',
        '@open test Switch',
      ),
      'The job is still red, and it should be. `always()` doesn’t forgive a mistake. It only lets somebody sweep.',
    ),
  ],
  1947: [
    hands(
      'Follow the ripple',
      'Nine parts of one repository. The lines show who uses whom. Tap a part to change it, and choose what the robot tests after that.',
      sim(
        'touched',
        {},
        'Miss *no* mistake this week, with less than *100* minutes of tests. Then change a part that at least *5* parts depend on.',
        'missed<=0 week<=100 wide>=5',
      ),
      'Try `money` and then `website`. The lower a part lies, the more it can break. That’s why you change the foundation in small steps.',
    ),
    hands(
      'A recipe that decides for itself',
      'The first job looks at what has changed and prints a list. The matrix of the second job is made from it. But Git finds nothing to compare with, because only the newest commit was fetched.',
      flow(
        `name: Affected
on: push
jobs:
  look:
    runs-on: ubuntu-latest
    outputs: {parts: '\${{ steps.find.outputs.parts }}'}
    steps:
      - uses: actions/checkout@v6
        with: {fetch-depth: 1}      # try 2
      - id: find
        run: |
          git diff --name-only HEAD~1 > changed.txt
          python3 affected.py >> "$GITHUB_OUTPUT"
  test:
    needs: look
    strategy:
      matrix:
        part: \${{ fromJSON(needs.look.outputs.parts) }}
    runs-on: ubuntu-latest
    steps: [{run: 'echo "Testing \${{ matrix.part }}"'}]`,
        'Fetch *two* commits, so that Git can compare them.',
        'fetch-depth: 1} ~> fetch-depth: 2}',
        'Testing website',
        `${file(
          'affected.py',
          `
import json
from pathlib import Path

users = {"money": ["tickets"], "tickets": ["app", "bills"],
         "app": ["website"], "wind": ["cabins"]}
files = Path("changed.txt").read_text().split()
changed = [name.split("/")[0] for name in files]
found = []
while changed:
    part = changed.pop()
    if part not in found:
        found.append(part)
        changed += users.get(part, [])
print("parts=" + json.dumps(found))`,
        )}
tickets/prices.py=ADULT = 24
wind/limits.py=MAX = 60
@on main by=Emre say=Tickets get dearer
tickets/prices.py=ADULT = 25`,
      ),
      'Emre touched one file in `tickets`. Four parts are tested, and the wind sensor isn’t. Open `affected.py` above to see the map.',
    ),
  ],
  1948: [
    hands(
      'Forty-one minutes, eight ideas',
      'The dashed line is at ten minutes. Each idea costs some of your time, and some only help together with others.',
      sim(
        'tenminutes',
        {},
        'Get below *10 minutes* with at most *3 days* of work.',
        'minutes<=10 days<=3',
      ),
      'Splitting into jobs is the one that hurts at first and pays off with the pantry. That’s why the order matters.',
    ),
    hands(
      'Forget the old run',
      'Jonna pushes, notices a typo, and pushes again twenty seconds later. Nobody needs the first answer anymore, but it’s still keeping a machine busy.',
      flow(
        `name: CI
on: push

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: false      # try true

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: sleep 90
      - run: echo "All tests are green"`,
        'Cancel the old run as soon as there’s a newer one.',
        'cancel-in-progress: false ~> cancel-in-progress: true ',
        'canceled',
        `cable.py=MAX_WIND = 60
@push main
@on main by=Jonna say=Fix a typo
cable.py=MAX_WIND = 55
@push main +20s`,
      ),
      'With `false`, the second run stands in line behind the first, and Jonna waits for both. The name of the branch is part of the group, so nobody stops the runs of somebody else.',
    ),
  ],
} as Record<number, [Page, Page]>
