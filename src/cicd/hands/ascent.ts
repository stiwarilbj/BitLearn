import { hands, sim, type Page } from '../../read/model.ts'
import { flow, js, python, sql, yaml } from '../../run/model.ts'

const lift = `v1.js=page('/', () => 'Version 1')\\nlisten(3000)
v2.js=page('/', () => 'Version 2')\\nlisten(3000)`

export default {
  1965: [
    hands(
      'Riding along in the dark',
      'The new code works out the price again, right next to the old one. The guests pay what the old one says. Three rare mistakes are hidden in the new code. Let it run along until you’ve found them.',
      sim(
        'darkride',
        {},
        'Find all *3* mistakes without a *single* guest noticing anything.',
        'found>=3 felt<=0',
      ),
    ),
    hands(
      'Ask both, answer with one',
      'For each guest, this program asks the old and the new code. The guest gets the old price, and a difference is only written down. Something’s wrong with the new one. Find out what those guests have in common.',
      python(
        `def new_price(age, card):
    price = 0 if age < 6 else 12 if age < 16 else 24
    if card:                      # try: if card and age >= 16:
        price = round(price * 0.8, 2)
    return price

different = 0
for name, age, card in guests:
    old = old_price(age, card)
    new = new_price(age, card)    # Nobody pays this one
    if new != old:
        different += 1
        print(f"{name}, {age}, card {card}: {old} or {new}?")

print(different, "of", len(guests), "are different")`,
        'Repair \`new_price\`, until *0* prices are different.',
        'if card:                      # try: if card and age >= 16: ~> if card and age >= 16:',
        '0 of 9 are different',
        `guests = [
    ("Ada", 34, True), ("Bo", 12, False), ("Cleo", 9, True),
    ("Dina", 41, False), ("Eli", 15, True), ("Fay", 4, True),
    ("Gus", 67, True), ("Hana", 16, True), ("Ivo", 7, False),
]

def old_price(age, card):
    if age < 6:
        return 0
    if age < 16:
        return 12
    return 19.2 if card else 24`,
      ),
      'The discount was only meant for adults, and nobody had ever written that down. The old code knew it. Now the new one does, too.',
    ),
  ],
  1966: [
    hands(
      'Swap twelve cabins',
      'The cable has to keep running while the cabins are swapped. The blue ones are version 1, the green ones version 2. Play it once with a good version, and once with a broken one.',
      sim(
        'twelvecabins',
        {},
        'Find settings with which a good version is up in at most *12 minutes*, with never fewer than *12* cabins, and a broken one reaches *nobody*. Then play the broken one.',
        'minutes<=12 least>=12 bad<=0 broken>=1',
      ),
    ),
    hands(
      'Green, but nothing’s up there',
      'The robot sends version 2 to the cluster and reports: done, all green. But somebody has forgotten to put version 2 into the registry, so it can’t even start. Look at the last lines below, and then at what the robot has checked.',
      flow(
        `name: Up to the summit
on: push

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: Send version 2
        run: kubectl set image deployment/lift lift=arven/lift:2

      # Without this line, nobody looks whether it has arrived
      # - run: kubectl rollout status deployment/lift --timeout=60s`,
        'Let the robot *wait* until the new cabins are really running.',
        '# - run: kubectl rollout status deployment/lift --timeout=60s ~> - run: kubectl rollout status deployment/lift --timeout=60s',
        '/✗ deploy/',
        `${lift}
@kube
@image arven/lift:1 v1.js
$ kubectl create deployment lift --image=arven/lift:1 --replicas=3
$ kubectl wait --for=condition=available deployment/lift
> sleep 10 && kubectl get pods
> kubectl get deployment lift`,
      ),
      'Now the light is red, and that’s the truth. The guests haven’t noticed anything: Kubernetes kept the old cabins on the cable, since the new ones never got ready.',
    ),
  ],
  1967: [
    hands(
      'Two cables and a lever',
      'The guests ride the blue cable. Bring version 2 to the summit on a second one, step by step. Each step takes its time. And don’t be surprised if something goes wrong.',
      sim(
        'twocables',
        {},
        'Get everybody onto a *healthy* green cable and take the blue one down. The guests may have trouble for at most *3 minutes*.',
        'done>=1 errors<=3',
      ),
    ),
    hands(
      'Pull the lever yourself',
      'Both versions are running in this cluster, each with its own color. A service is the lever: it sends all guests to the pods whose labels fit. Which ones it takes is one word in this file.',
      yaml(
        `apiVersion: v1
kind: Service
metadata:
  name: lift
spec:
  selector:
    app: lift
    color: blue      # try green
  ports:
    - port: 80
      targetPort: 3000`,
        'Send all the guests to the *green* cable.',
        'color: blue      # try green ~> color: green',
        '/(Version 2\\s*){3}/',
        `${lift}
@kube ingress
@image arven/lift:1 v1.js
@image arven/lift:2 v2.js
door.yaml=apiVersion: networking.k8s.io/v1\\nkind: Ingress\\nmetadata: {name: door}\\nspec:\\n  rules:\\n    - host: lift.example\\n      http:\\n        paths:\\n          - path: /\\n            pathType: Prefix\\n            backend: {service: {name: lift, port: {number: 80}}}
blue.yaml=apiVersion: apps/v1\\nkind: Deployment\\nmetadata: {name: blue}\\nspec:\\n  replicas: 2\\n  selector: {matchLabels: {app: lift, color: blue}}\\n  template:\\n    metadata: {labels: {app: lift, color: blue}}\\n    spec:\\n      containers:\\n        - {name: lift, image: "arven/lift:1"}
green.yaml=apiVersion: apps/v1\\nkind: Deployment\\nmetadata: {name: green}\\nspec:\\n  replicas: 2\\n  selector: {matchLabels: {app: lift, color: green}}\\n  template:\\n    metadata: {labels: {app: lift, color: green}}\\n    spec:\\n      containers:\\n        - {name: lift, image: "arven/lift:2"}
$ kubectl apply -f blue.yaml -f green.yaml -f door.yaml
$ kubectl wait --for=condition=available deployment/blue deployment/green
@save service.yaml
> kubectl apply -f service.yaml
> kubectl get deployments
> for guest in 1 2 3; do curl -s lift.example; done`,
      ),
      'No pod was started or stopped for this. If you put the word back to \`blue\`, everybody’s on the old cable again, a second later.',
    ),
  ],
  1968: [
    hands(
      'How much do two guests tell you?',
      'Normally, 5 in 1,000 guests have some trouble with the app. If the new version is sick, it’s more. The two hills show how many troubles you’d count in either case. If they overlap, you can’t tell them apart.',
      sim(
        'firstcabin',
        {},
        'Notice a sick version in *95 of 100* cases, within *30 minutes*, and with at most *10* extra guests in trouble.',
        'seen>=95 minutes<=30 hurt<=10',
      ),
    ),
    hands(
      'Ten first rides',
      'Two versions, ten first rides each. The good one goes wrong for 5 in 1,000 guests, the sick one for 40. The bell rings if it was more than 15 in 1,000. Can you trust it with only 20 guests?',
      python(
        `import random

guests_in_first_cabin = 20        # try 800

def bell_rings(chance):
    troubles = 0
    for guest in range(guests_in_first_cabin):
        if random.random() < chance:
            troubles += 1
    return troubles / guests_in_first_cabin > 0.015

for version, chance in [("good", 0.005), ("sick", 0.04)]:
    rides = [bell_rings(chance) for _ in range(10)]
    print(version, "version:", *["!" if rang else "." for rang in rides])
    print("  The bell rang", sum(rides), "of 10 times")`,
        'The bell should *never* ring for the good version, and *all 10* times for the sick one.',
        'guests_in_first_cabin = 20        # try 800 ~> guests_in_first_cabin = 800',
        '/good[^]*rang 0 of 10[^]*sick[^]*rang 10 of 10/',
      ),
      'Run it a few times with 20, 100 and 800. With few guests, it’s a game of dice. With many, it’s a measurement.',
    ),
  ],
  1969: [
    hands(
      'Who gets the new one?',
      'Each square is a guest, and each guest opens the app four times. Blue means that the new snow report is on. A red frame means that something has changed since the last visit.',
      sim(
        'switchinside',
        {},
        'Switch it on for at least *20%*, so that it *never* changes between visits, and at most *4* guests get both experiments.',
        'share>=20 flicker<=0 twice<=4',
      ),
    ),
    hands(
      'The same answer every time',
      'A switch for a part of the guests. At the moment, chance decides, and it decides again at each visit. \`hash\` turns a text into a number, always the same one for the same text.',
      js(
        `const percent = 30

function isOn(feature, guest) {
  const number = Math.random() * 100   // try hash(feature + guest) % 100
  return number < percent
}

for (const guest of ['Ada', 'Bo', 'Cleo', 'Dina', 'Eli', 'Fay']) {
  const visits = [1, 2, 3, 4].map(() => isOn('snow', guest))
  const words = visits.map((on) => (on ? 'new' : 'old')).join(' ')
  const changes = new Set(visits).size > 1
  console.log(guest.padEnd(5), words, changes ? '← changes' : '')
}

function hash(text) {
  let h = 7
  for (const letter of text) h = (h * 31 + letter.charCodeAt(0)) % 99991
  return h
}`,
        'Let the *name* decide, so that nobody’s app changes from visit to visit.',
        'Math.random() * 100   // try hash(feature + guest) % 100 ~> hash(feature + guest) % 100',
        '/^(?![^]*changes)[^]*Fay/',
      ),
      'Now raise \`percent\` to 60. Whoever had the new one keeps it, and others join them.',
    ),
  ],
  1970: [
    hands(
      'How far can you go back?',
      'A column gets a new name. You plan over eight releases. Each row shows where you are, and each cell whether going back to that older release would still work, with the table as it is by then.',
      sim(
        'tworooms',
        {},
        'Be able to go back *2* releases at any time, and still get rid of the old column by release *6*.',
        'back>=2 tidy<=6 wrong<=0',
      ),
    ),
    hands(
      'Two cabins, one table',
      'The new version calls the column \`full_name\`. While it rides up, the old one is still in use and asks for \`name\`. Both have to work with the same table at the same time.',
      sql(
        `-- Before the ride: change the table
ALTER TABLE guests RENAME COLUMN name TO full_name;
-- ALTER TABLE guests ADD COLUMN full_name TEXT;
-- UPDATE guests SET full_name = name;

-- The new cabins ask like this
SELECT full_name, ticket FROM guests;

-- The old cabins, still riding, ask like this
SELECT name, ticket FROM guests;`,
        '*Add* the new column and copy the names, and don’t rename anything.',
        `ALTER TABLE guests RENAME COLUMN name TO full_name; ~> -- Nothing is renamed or dropped yet
-- ALTER TABLE guests ADD COLUMN full_name TEXT; ~> ALTER TABLE guests ADD COLUMN full_name TEXT;
-- UPDATE guests SET full_name = name; ~> UPDATE guests SET full_name = name;`,
        '/full_name[^]*Ada Berg[^]*name[^]*Ada Berg/',
        `CREATE TABLE guests (name TEXT, ticket TEXT);
INSERT INTO guests VALUES
  ('Ada Berg', 'day'), ('Bo Lind', 'week'), ('Cleo Vos', 'half day');`,
      ),
      'Now both versions find their column, and there’s a way back. The old one can go when nobody asks for it anymore, some releases later.',
    ),
  ],
  1971: [
    hands(
      'Back or forward?',
      'A release has broken the ticket sales. There are two ways to repair it, and the bars show how long the guests wait in each case. Prepare something on a calm day, and look at the upper bar.',
      sim('waydown', {}, 'Make sure that the guests wait at most *10 minutes*.', 'down<=10'),
    ),
    hands(
      'A button for the way down',
      'Emre starts this recipe by hand and types in which version should be up. Today, it’s v41, because v42 is broken. But the recipe doesn’t listen. What does the last step say?',
      flow(
        `name: Bring a version up
on:
  workflow_dispatch:
    inputs:
      version:
        description: Which one?
        required: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          ref: main        # try \${{ inputs.version }}
      - run: python3 lift.py`,
        'Fetch the version that Emre has *typed in*.',
        'ref: main        # try ${{ inputs.version }} ~> ref: ${{ inputs.version }}',
        'Version 41',
        `lift.py=print("Version 41: tickets work")
@tag v41 before
@on main by=Jonna say=New ticket page
lift.py=print("Version 42: tickets are broken")
@save .github/workflows/up.yml
@start version=v41 by=Emre`,
      ),
      'One recipe for both directions. It’s used every day on the way up, so on a bad day, nobody has to find out whether it still works.',
    ),
  ],
  1972: [
    hands(
      'Twelve weeks and five rules',
      'Each square is a ride, and the number says how many changes were on board. A dark frame means a weekend that somebody will remember. Which rules would you like to have?',
      sim(
        'fridayplan',
        {},
        '*No* ruined weekend, *no* bad day for the guests, and no change has to *wait*.',
        'ruined<=0 bad<=0 wait<=0',
      ),
    ),
    hands(
      'It comes down by itself',
      'Ten to four on a Friday. Version 2 rides up, and it never gets ready. The job that would bring version 1 back never starts. Change that, and go home.',
      flow(
        `name: Friday
on: push

jobs:
  up:
    runs-on: ubuntu-latest
    steps:
      - run: kubectl set image deployment/lift lift=arven/lift:2
      - run: kubectl rollout status deployment/lift --timeout=60s

  back:
    needs: up
    if: false        # try failure()
    runs-on: ubuntu-latest
    steps:
      - run: kubectl rollout undo deployment/lift
      - run: kubectl rollout status deployment/lift`,
        'Start the job \`back\` whenever something has *failed* before it.',
        'if: false        # try failure() ~> if: failure()',
        '/✓ back/',
        `${lift}
@kube
@image arven/lift:1 v1.js
$ kubectl create deployment lift --image=arven/lift:1 --replicas=3
$ kubectl wait --for=condition=available deployment/lift
> kubectl get deployment lift -o wide`,
      ),
      'The run is still red, so on Monday, somebody will look at it. But version 1 is up, and nobody had to come back from the train.',
    ),
  ],
} as Record<number, [Page, Page]>
