import { hands, sim, type Page } from '../../read/model.ts'
import { flow } from '../../run/model.ts'
import { app, fares, file, ready, wind } from '../made.ts'

const ci = (run: string) => `name: CI
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - run: ${run}`

export default {
  1949: [
    hands(
      'Hang up the nets',
      '24 mistakes fall from the top. At the moment, there’s only one net, with 40 big tests. Some shapes only get stuck in certain nets.',
      sim('nets', {}, 'Catch all *24* in at most *10 minutes* per run.', 'caught>=24 minutes<=10'),
    ),
    hands(
      'Which floor finds the line?',
      'Children under 16 should pay half. The test for a family’s bill is red, but where’s the mistake? Below it is a small test for one single ticket. It only asks about an adult so far.',
      flow(
        `import pytest
from tickets import bill, fare

def test_family_bill():
    assert bill([40, 38, 14, 7]) == 72

@pytest.mark.parametrize('age, price', [
    (40, 24),
    # (14, 12),
])
def test_one_ticket(age, price):
    assert fare(age) == price`,
        'Let the small test ask about somebody who is *14*, by taking away the `#`.',
        '# (14, 12), ~> (14, 12),',
        'test_one_ticket[14-12]',
        `@save test_tickets.py
${fares}
${file('.github/workflows/ci.yml', ci('pytest -q --tb=short'))}`,
      ),
      'The big test says 84 instead of 72. The small one says \`fare(14)\`, and there’s the line: the border is at 12, and it should be at 16.',
    ),
  ],
  1950: [
    hands(
      'Sort the turnstiles',
      'A hundred broken changes come up from the valley. Each gate sends some of them back. The red part of a bar is what it stops, and whoever turns back early doesn’t cost much.',
      sim(
        'turnstile',
        {},
        'Let a broken change hear about it after *9 minutes* or less, without using more than *9 minutes* of machine time.',
        'red<=9 paid<=9',
      ),
    ),
    hands(
      'Three seconds first',
      'Jonna’s change has a small mistake: a name that doesn’t exist. The style check sees it at once. But the big test has already started, and it keeps a machine busy for ten minutes.',
      flow(
        `name: CI
on: push

jobs:
  style:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: pip install -q ruff
      - run: ruff check .

  browser:
    needs: []        # try style
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: sleep 600
      - run: echo "Clicked through 40 pages"`,
        'Let the big test wait for the *style* check.',
        'needs: []        # try style ~> needs: style     # try style',
        'Skipped, because style',
        file('cable.py', 'MAX_WIND = 60\n\ndef may_run(wind):\n    return wind <= MAX_WIN'),
      ),
      'For a good change, this costs a few seconds more. For a broken one, it saves ten minutes of a machine, and Jonna’s patience.',
    ),
  ],
  1951: [
    hands(
      'Three runs of the same commit',
      'Eight tests, six commits, and each commit has been tested three times without any change. Tap a test to put it on the bench. But careful: some of them are red for a good reason.',
      sim(
        'moody',
        {},
        'Put the moody ones aside, until no light *lies* anymore. Lose *none* that has found something.',
        'wrong<=0 lost<=0',
      ),
    ),
    hands(
      'Don’t wait for the clock',
      'The map takes between one and four seconds to load, a bit differently each time. The test waits for exactly two. Below, the same code is tested four times.',
      flow(
        `import time
from page import Page, wait_until

def test_map_loads():
    page = Page()
    time.sleep(2)        # try wait_until(page.ready)
    assert page.ready()`,
        'Wait until the *page* is ready, not until two seconds are over.',
        'time.sleep(2)        # try wait_until(page.ready) ~> wait_until(page.ready)',
        '/^(?![^]*✗)[^]*success/',
        `@save test_map.py
${file(
  'page.py',
  `
import random
import time

class Page:
    def __init__(self):
        self.done = time.monotonic() + random.uniform(1, 4)

    def ready(self):
        return time.monotonic() >= self.done

def wait_until(ready, limit=30):
    end = time.monotonic() + limit
    while not ready() and time.monotonic() < end:
        time.sleep(0.1)`,
)}
${file('.github/workflows/ci.yml', ci('pytest -q --tb=line'))}
@push main
@push main
@push main
@push main`,
      ),
      'Now a slow machine only makes the test slower, not red. And if the page never loads, the test still fails, after thirty seconds.',
    ),
  ],
  1952: [
    hands(
      'Seven little changes',
      'In the code below, somebody has changed seven spots of the function, one after another. The blue bar shows which lines have run. So far, there’s one test, and it only calls the function.',
      sim('mutants', {}, 'Notice all *7* changes with at most *4* tests.', 'killed>=7 tests<=4'),
    ),
    hands(
      'A hundred percent, and still wrong',
      'Something is wrong with the price of an adult’s ticket. The test calls the function with 40, 10 and 3, so every line runs. Look at the table that says 100%.',
      flow(
        `from tickets import fare

def test_adult():
    fare(40)        # try assert fare(40) == 24

def test_child():
    assert fare(10) == 12

def test_baby():
    assert fare(3) == 0`,
        'Make the first test look at the *result*.',
        'fare(40)        # try assert fare(40) == 24 ~> assert fare(40) == 24',
        'assert 0 == 24',
        `@save test_tickets.py
${file(
  'tickets.py',
  `
def fare(age):
    if age < 6:
        return 0
    if age < 16:
        return 12
    return 0`,
)}
${file(
  '.github/workflows/ci.yml',
  ci('pytest -q --tb=short --cov=tickets').replace(
    'pip install -q pytest',
    'pip install -q pytest pytest-cov',
  ),
)}`,
      ),
      'The coverage is 100% both times. Only one of the two runs protects you from giving tickets away.',
    ),
  ],
  1953: [
    hands(
      'Give everybody the same',
      'Fourteen files with tests, and four helpers. The gray minute at the start is for getting ready. The yellow file takes eight minutes.',
      sim(
        'heavypile',
        {},
        'Be done after *6 minutes* with at most *6 helpers*.',
        'minutes<=6 helpers<=6',
      ),
    ),
    hands(
      'One recipe, several helpers',
      'A matrix can do more than versions. Here, it numbers the helpers, and `pytest-split` gives each one its share. There are eight tests of 30 seconds each.',
      flow(
        `name: CI
on: push
jobs:
  test:
    strategy:
      matrix:
        helper: [1, 2]        # try [1, 2, 3, 4]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: pip install -q pytest pytest-split
      - name: My share
        run: >
          pytest -q --splits \${{ strategy.job-total }}
          --group \${{ matrix.helper }}`,
        'Let *four* helpers work side by side.',
        'helper: [1, 2]        # try [1, 2, 3, 4] ~> helper: [1, 2, 3, 4]',
        'test (4)',
        file(
          'test_rides.py',
          'import time\n\n' +
            [1, 2, 3, 4, 5, 6, 7, 8]
              .map((n) => `def test_ride_${n}():\n    time.sleep(30)`)
              .join('\n\n'),
        ),
      ),
      'The number of parts isn’t written anywhere a second time. `strategy.job-total` counts the helpers, so nobody can forget to change it.',
    ),
  ],
  1954: [
    hands(
      'Let them in',
      'Eight changes, all of them green on their own branch. One new comes every three minutes, and a test run takes a quarter of an hour. Two of them don’t get along.',
      sim(
        'lineup',
        {},
        'Keep main *never broken*, and have the last one in after *45 minutes*.',
        'broken<=0 last<=45',
      ),
    ),
    hands(
      'The queue asks, and nobody answers',
      'Two changes, `rename` and `groups`, are green on their own and stand in the queue. The rules say that `test` must answer before anything gets in. But the robot only listens for pull requests.',
      flow(
        `name: CI
on:
  pull_request:
  # merge_group:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - run: pytest -q --tb=line`,
        'Let the robot listen to the *queue* as well, by taking away the `#`.',
        '# merge_group: ~> merge_group:',
        '/cannot import name/',
        `${file('price.py', 'def price():\n    return 24')}
${file('bill.py', 'from price import price\n\ndef bill(guests):\n    return guests * price()')}
${file('test_bill.py', 'from bill import bill\n\ndef test_two():\n    assert bill(2) == 48')}
@on rename by=Jonna say=price is now fare
${file('price.py', 'def fare():\n    return 24')}
${file('bill.py', 'from price import fare\n\ndef bill(guests):\n    return guests * fare()')}
@on groups by=Emre say=A page for groups
${file('group.py', 'from price import price\n\ndef group(guests):\n    return guests * price() - 5')}
${file('test_group.py', 'from group import group\n\ndef test_ten():\n    assert group(10) == 235')}
@require test
@queue rename
@queue rename groups +2s`,
      ),
      'The second change was tested on top of the first one, and there it breaks. It gets its ticket back, and main has never been red.',
    ),
  ],
  1955: [
    hands(
      'The rules of the door',
      'Seven people come to the door. Each rule keeps somebody out, and one of them keeps out the wrong person.',
      sim('gatekeeper', {}, 'Decide *7* times the right way.', 'right>=7'),
    ),
    hands(
      'Waiting for an answer',
      'Wim has corrected one word in the README. The rules want a green `test`, but this workflow sleeps when only texts change. Look at the line below the run that never was.',
      flow(
        `name: CI
on:
  pull_request:
    paths-ignore: ['**.md']    # try it without this line

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - run: pytest -q`,
        'Let the robot always answer. Turn the line with `paths-ignore` into a note, by writing a `#` in front of it.',
        "paths-ignore: ['**.md'] ~> # paths-ignore: ['**.md']",
        '/success/',
        `${app}
README.md=Welcom to Arven
@require test
@on typo by=Wim say=Fix a typo
README.md=Welcome to Arven
@pull typo`,
      ),
      'If your tests take long, let the workflow start anyway and skip the job with an `if`. A skipped job gives an answer, a sleeping workflow doesn’t.',
    ),
  ],
  1956: [
    hands(
      'Plan your gate',
      'Six checks, and at the moment, all of them stand in front of the merge. Look at how many people go around it.',
      sim(
        'gateplan',
        {},
        'Let nobody wait longer than *10 minutes*, with at most *3* false alarms, and leave no more than *8* mistakes to the guests.',
        'wait<=10 alarms<=3 guests<=8',
      ),
      'The signature takes a day and finds one mistake in a hundred. You’d hardly miss it.',
    ),
    hands(
      'The job at the end',
      'Only one check is required: `all-green`, which waits for the others. A test is red. So may the change go in? Look at what the rules say, and why.',
      flow(
        `name: CI
on: pull_request
jobs:
  style:
    runs-on: ubuntu-latest
    steps: [{run: echo "Looks tidy"}]
  test:
    runs-on: ubuntu-latest
    steps:
${ready}
      - run: pytest -q --tb=line

  all-green:
    needs: [style, test]
    # if: always()
    runs-on: ubuntu-latest
    steps:
      - run: echo "\${{ toJSON(needs.*.result) }}"
      - if: contains(needs.*.result, 'failure')
        run: exit 1`,
        'Take away the `#`, so that the last job runs *in any case*.',
        '# if: always() ~> if: always()',
        '/all-green[^]*failure[^]*exit code 1/',
        `${app}
@require all-green
@on windy by=Emre say=Ride in more wind
${wind.replace('60', '90')}
@pull windy`,
      ),
      'Without `always()`, the last job is skipped as soon as something fails, and “skipped” counts as passed. It’s a small line with a big effect, and it’s missing in many real projects.',
    ),
  ],
} as Record<number, [Page, Page]>
