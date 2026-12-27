import { hands, sim, type Page } from '../../read/model.ts'
import { flow, python, shell, sql } from '../../run/model.ts'

const crew = `v1.js=page('/', () => 'Lift')\\nlisten(3000)
@kube
@image arven/lift:1 v1.js`

// The log of a red run. The reason is line 412.
const log = [
  ...Array.from({ length: 411 }, (_, i) => `test_${i + 1} passed`),
  'ERROR: certificate for prices.arven.example has expired',
  'No prices today, going on with an empty list',
  ...Array.from({ length: 467 }, (_, i) => `test_${i + 412} passed`),
  ...Array.from({ length: 18 }, (_, i) => `FAILED test_price_${i + 1}: KeyError: 'adult'`),
  '18 failed, 878 passed in 94.21s',
  'Error: Process completed with exit code 1.',
]

export default {
  1973: [
    hands(
      'The diary of a month',
      'Thirty days, and each square is a ride. Green went well, red didn’t, and purple is a repair that nobody had planned. Below, you see what the five numbers make of it. Pick some habits, and watch which numbers move.',
      sim(
        'fivenumbers',
        {},
        'Ride at least *20 times*, wait less than *a day*, and be back within *an hour* after a bad ride, with at most *3* new habits.',
        'often>=20 wait<=1 hours<=1 habits<=3',
      ),
    ),
    hands(
      'Ask the ride book',
      'Each ride of the season is a row in this table. The query works out four of the five numbers for all of them together. \`hours\` is the way from the commit to the summit, \`bad\` the share of bad rides in percent, and \`down\` the minutes until it worked again. Is Arven getting better?',
      sql(
        `SELECT
  'season'                    AS month,   -- try: month
  COUNT(*)                    AS rides,
  ROUND(AVG(hours_waited))    AS hours,
  100 * SUM(broke) / COUNT(*) AS bad,
  ROUND(AVG(CASE WHEN broke THEN minutes_down END)) AS down
FROM rides
-- GROUP BY month ORDER BY MIN(id);`,
        'Get a line *for each month*, and read down the columns.',
        `'season'                    AS month,   -- try: month ~> month,
-- GROUP BY month ORDER BY MIN(id); ~> GROUP BY month ORDER BY MIN(id);`,
        '/Jan[^]*Feb[^]*Mar/',
        `CREATE TABLE rides (id INTEGER PRIMARY KEY, month TEXT, hours_waited REAL, broke INTEGER, minutes_down INTEGER);
INSERT INTO rides (month, hours_waited, broke, minutes_down) VALUES
  ('Jan', 310, 1, 240), ('Jan', 280, 0, 0), ('Jan', 330, 1, 180),
  ('Feb', 70, 0, 0), ('Feb', 52, 1, 45), ('Feb', 48, 0, 0), ('Feb', 66, 0, 0),
  ('Feb', 44, 1, 60), ('Feb', 50, 0, 0),
  ('Mar', 5, 0, 0), ('Mar', 3, 0, 0), ('Mar', 6, 1, 8), ('Mar', 2, 0, 0), ('Mar', 4, 0, 0),
  ('Mar', 5, 0, 0), ('Mar', 3, 0, 0), ('Mar', 4, 0, 0), ('Mar', 7, 0, 0), ('Mar', 2, 1, 6),
  ('Mar', 3, 0, 0), ('Mar', 4, 0, 0);`,
      ),
      'More rides, less waiting, and fewer bad ones, all at once. That’s the surprising thing about these numbers: they rarely fight each other.',
    ),
  ],
  1974: [
    hands(
      'What’s lying on the table?',
      'Four people work on this board. A change is written, checked by somebody else, and then it waits for its ride. Decide how many may be open at once, and how many ride together. Press Play, and watch the pile.',
      sim(
        'littleslaw',
        {},
        'Bring up at least *9 changes* a week, and let none of them take longer than *2 days*.',
        'week>=9 wait<=2',
      ),
    ),
    hands(
      'Who was it?',
      'Forty changes go up, and 3 of them are broken. After a bad ride, everything on board is a suspect. This program counts how many changes somebody has to look through.',
      python(
        `broken = [7, 18, 33]
changes_per_ride = 10        # try 1

rides = 0
suspects = 0
for first in range(1, 41, changes_per_ride):
    on_board = range(first, first + changes_per_ride)
    rides += 1
    bad = [change for change in on_board if change in broken]
    if bad:
        suspects += len(on_board)
        print(f"Ride {rides}: which of {len(on_board)} was it?")

print(rides, "rides,", suspects, "changes to look through")`,
        'Get down to *3* changes to look through.',
        'changes_per_ride = 10        # try 1 ~> changes_per_ride = 1',
        '40 rides, 3 changes to look through',
      ),
      'The mistakes are the same three. But now each one arrives alone, and it has a name and an author.',
    ),
  ],
  1975: [
    hands(
      'Somebody has turned a screw',
      'On the left is the plan in the repository, on the right what’s really up there. You can turn both. Every three minutes, the robot walks by and compares them. First try it with your hands at the summit.',
      sim(
        'driftwatch',
        {},
        'Let the robot *undo* something that you’ve turned by hand. Then get *14 cabins* up so that they’re still there after *two* more rounds.',
        'undone>=1 lasting>=2',
      ),
    ),
    hands(
      'A robot that puts it back',
      'The plan says three cabins. Last night, somebody made it one, by hand, and told nobody. Every ten minutes, this workflow compares the plan with the mountain. It sees the difference. And then?',
      flow(
        `name: Compare
on:
  schedule:
    - cron: '*/10 * * * *'

jobs:
  compare:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: kubectl diff -f lift.yaml || echo "That’s not the plan!"
      # - run: kubectl apply -f lift.yaml`,
        'Let the robot *apply* the plan again, so that three cabins are running.',
        '# - run: kubectl apply -f lift.yaml ~> - run: kubectl apply -f lift.yaml',
        '/lift\\s+3\\/3/',
        `${crew}
lift.yaml=apiVersion: apps/v1\\nkind: Deployment\\nmetadata:\\n  name: lift\\nspec:\\n  replicas: 3\\n  selector:\\n    matchLabels: {app: lift}\\n  template:\\n    metadata:\\n      labels: {app: lift}\\n    spec:\\n      containers:\\n        - name: lift\\n          image: arven/lift:1
$ kubectl apply -f lift.yaml
$ kubectl wait --for=condition=available deployment/lift
$ kubectl scale deployment lift --replicas=1
$ sleep 5
@cron
> sleep 5 && kubectl get deployment lift`,
      ),
      'Tools such as Argo CD and Flux do exactly this, all day long. If you want a fourth cabin, you change the file.',
    ),
  ],
  1976: [
    hands(
      'Thirty changes and their mountains',
      'Each triangle is a test mountain that’s up on that day. Blue ones are in use. Gray ones have been forgotten, and they cost just as much. See who has to wait, and what the month costs.',
      sim('previews', {}, 'Nobody *waits*, and the month costs at most *€200*.', 'wait<=0 cost<=200'),
    ),
    hands(
      'Two changes, one mountain',
      'For each pull request, this workflow puts up a small copy of the app. Jonna’s and Emre’s are open at the same time. In the end, only one copy is there, and Jonna wonders why the new prices are gone.',
      flow(
        `name: Preview
on: pull_request
env:
  NAME: preview     # try preview-\${{ github.event.number }}

jobs:
  preview:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: |
          kubectl delete deployment $NAME --ignore-not-found
          kubectl create deployment $NAME --image=arven/lift:1
          kubectl annotate deployment $NAME change="$(cat news.txt)"`,
        'Give each change *a mountain of its own*.',
        'NAME: preview     # try preview-${{ github.event.number }} ~> NAME: preview-${{ github.event.number }}',
        '/preview-12 +New prices[^]*preview-13 +Snow report/',
        `${crew}
news.txt=Nothing new
@on prices say=New prices
news.txt=New prices
@on snow by=Emre say=Snow report
news.txt=Snow report
@pull prices
@pull snow
> sleep 5
> kubectl get deployments -o custom-columns=NAME:.metadata.name,CHANGE:.metadata.annotations.change`,
      ),
      'Now each pull request has an address where you can look at it. What’s still missing is a second workflow that takes the copy down when the change is in.',
    ),
  ],
  1977: [
    hands(
      'Find the line',
      'A log with 900 lines. The strip on the left shows all of it, with your hits marked. You can only see nine lines at a time. When you think you’ve found the reason, tap that line.',
      sim(
        'firsterror',
        {},
        'Tap the line where the trouble *began*, after at most *3* looks.',
        'found>=1 looks<=3',
      ),
    ),
    hands(
      'Let the shell read it',
      'The log of a red run, as a file. \`tail\` shows how it ended, and that’s what most people look at. \`grep\` shows lines with a certain word, \`-n\` adds their numbers, and \`-m 1\` stops at the first one.',
      shell(
        `wc -l run.log

# The end: only what has happened in the end
tail -n 4 run.log

# Change this: search for ERROR, and only the first one
grep -n -m 3 "passed" run.log`,
        'Find the *first* line with \`ERROR\` and its number.',
        'grep -n -m 3 "passed" run.log ~> grep -n -m 1 "ERROR" run.log',
        '/412:ERROR: certificate/',
        'run.log=' + log.join('\\n'),
      ),
      'Eighteen red tests, and not one of them is wrong. An expired certificate, four hundred lines earlier, was the only thing that happened.',
    ),
  ],
  1978: [
    hands(
      'The robot is ill',
      'No ticket works, the fix is ready, and the robot doesn’t answer. Choose a way up. In the drawer is what you’ve prepared on a calm day. Try both cases: only the robot is ill, or the whole house where your code lives.',
      sim(
        'sickrobot',
        {},
        'Find a way that takes at most *30 minutes* in *both* cases and keeps all *4* safety checks.',
        'worst<=30 kept>=4',
      ),
    ),
    hands(
      'The same steps, by hand',
      'Jonna’s laptop, with the same three steps that the robot would do. But a robot stops at a red test, and a shell simply goes on with the next line. Watch what it sends up.',
      shell(
        `# Without this line, a red test doesn’t stop anything
# set -e

pytest -q
tar -czf lift.tar.gz lift.py
cloud deploy lift.tar.gz`,
        'Make the shell *stop* at the first red step.',
        '# set -e ~> set -e',
        '/^(?![^]*Deployed)[^]*1 failed/',
        `lift.py=def price(age):\\n    return 12 if age < 18 else 24
test_lift.py=from lift import price\\n\\ndef test_child():\\n    assert price(15) == 12\\n\\ndef test_adult():\\n    assert price(16) == 24
@laptop pytest cloud`,
      ),
      'Put these lines into a file such as \`ship.sh\` and let the robot call it, too. Then the way by hand is tried out every day, and nobody has to remember it.',
    ),
  ],
  1979: [
    hands(
      'The pile in front of the committee',
      'Three changes are finished each day, and one in ten touches money or logins. The bars show the pile in front of the door. Somebody has to look at them. Who, how often, and for how long?',
      sim(
        'signature',
        {},
        'Let a change wait less than *a day*, find at least *80 of 100* mistakes in the *dangerous* ones, and be able to show who agreed.',
        'wait<=1 risky>=80 proof>=1',
      ),
    ),
    hands(
      'Sort them at the door',
      'A small program decides who has to agree. At the moment, everything goes to the committee, which meets on Thursdays. Change the rule, so that only the dangerous changes have to wait.',
      python(
        `changes = {
    "Fix a typo": ["about.html"],
    "New snow report": ["snow.py", "snow.html"],
    "Pay by phone": ["payment.py", "tickets.py"],
    "Bigger buttons": ["style.css"],
}
dangerous = ["payment.py", "login.py"]
waits = {"committee": 4, "colleague": 0.2}      # days

def who_agrees(files):
    # Change this to: if any(f in dangerous for f in files):
    if True:
        return "committee"
    return "colleague"

total = 0
for name, files in changes.items():
    who = who_agrees(files)
    total += waits[who]
    print(f"{name:16} {who:10} {waits[who]} days")
print("On average:", round(total / len(changes), 2), "days")`,
        'Send only the *dangerous* change to the committee.',
        'if True: ~> if any(f in dangerous for f in files):',
        '/Pay by phone +committee[^]*average: 1\\.15/',
      ),
      'Everybody still has a second pair of eyes. But a typo doesn’t have to wait for a Thursday anymore, and the committee has time for what matters.',
    ),
  ],
  1980: [
    hands(
      'Build the whole line',
      'Twenty changes want to ride from the laptop to the summit, and six of them carry a mistake. Put your line together, send them off, and see where each mistake gets off.',
      sim(
        'wholeline',
        {},
        'From the laptop to the summit in at most *30 minutes*, with at most *20* guests in trouble. Then *send* the twenty changes.',
        'minutes<=30 hurt<=20 sent>=1',
      ),
    ),
    hands(
      'Now it’s your turn to ride',
      'The line is ready: it tests, packs, waits for nobody, and brings the app up. This time, you don’t touch the workflow. You’re Jonna, and this is your code. Something’s wrong with it, and the robot will tell you what.',
      flow(
        `MAX_WIND = 60

def may_run(wind):
    return wind <= MAX_WIND

def price(age):
    if age < 6:
        return 0
    if age < 18:        # try 16
        return 12
    return 24`,
        'Repair the price, so that your change rides *all the way up*.',
        'if age < 18:        # try 16 ~> if age < 16:',
        '/✓ up/',
        `test_lift.py=from lift import may_run, price\\n\\ndef test_storm():\\n    assert not may_run(75)\\n\\ndef test_child():\\n    assert price(15) == 12\\n\\ndef test_adult():\\n    assert price(16) == 24
.github/workflows/line.yml=name: The whole line\\non: push\\n\\njobs:\\n  test:\\n    runs-on: ubuntu-latest\\n    steps:\\n      - uses: actions/checkout@v6\\n      - run: pip install pytest\\n      - run: pytest -q\\n\\n  pack:\\n    needs: test\\n    runs-on: ubuntu-latest\\n    steps:\\n      - uses: actions/checkout@v6\\n      - run: tar -czf lift.tar.gz lift.py\\n      - uses: actions/upload-artifact@v7\\n        with: {name: lift, path: lift.tar.gz}\\n\\n  up:\\n    needs: pack\\n    runs-on: ubuntu-latest\\n    steps:\\n      - uses: actions/download-artifact@v8\\n        with: {name: lift}\\n      - run: tar -xzf lift.tar.gz\\n      - run: python3 -c "import lift; print(lift.price(16), 'euros at the summit')"
@save lift.py`,
      ),
      'That’s the whole course in one picture. You change a line, and a few minutes later, it’s up there, or a friendly robot tells you why not.',
    ),
  ],
} as Record<number, [Page, Page]>
