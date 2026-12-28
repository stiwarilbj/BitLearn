import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2062: [
    hands(
      'Twenty terabytes in five minutes',
      'Count the flashes in one night of pictures. At first, each machine fetches its chunks from wherever they are. Add machines, and then think about who should travel.',
      sim(
        'movework',
        {},
        'Finish within *5 minutes*, and send at most *1 TB* through the network.',
        'total<=5 net<=1',
      ),
      'Waiting for a few seconds was quicker than starting right away. That’s because “right away” meant fetching 128 MB first.',
    ),
    hands(
      'Ask the disks, don’t empty them',
      'Kai wants to know how many bright flashes there are. Each of the three disks holds some. A picture needs 40 ms on the line, a number needs almost nothing.',
      cluster(
        `send_the_program = False             # try True

class Kai(Node):
    def count(self):
        for disk in ["D1", "D2", "D3"]:
            if send_the_program:
                self.send(disk, "count_bright", 5)
            else:
                self.send(disk, "all_pictures")

    def on_picture(self, sender, bright):
        self.total += bright > 5
        self.last = now()

    def on_answer(self, sender, number):
        self.total += number
        self.last = now()

class Disk(Node):
    def on_count_bright(self, sender, limit):
        n = sum(p > limit for p in self.pictures)
        self.send(sender, "answer", n)`,
        'Let the disks count their own pictures. Set `send_the_program` to `True`.',
        'send_the_program = False  ~> send_the_program = True ',
        '7 bright ones, after 40 ms',
        `def on_all_pictures(self, sender):
    for i, p in enumerate(self.pictures):
        self.after(40 * (i + 1), "send", sender, "picture", p)
def scene():
    Disk.on_all_pictures = on_all_pictures
    Disk.start = lambda self: setattr(self, "pictures", {"D1": [9, 2, 7, 8], "D2": [1, 6, 3, 9], "D3": [4, 7, 2, 6]}[self.name])
    Kai.start = lambda self: (setattr(self, "total", 0), setattr(self, "last", 0))
    machines(Kai, "Kai")
    machines(Disk, "D1 D2 D3")
    at(0, "Kai", "count")
    watch("total")
def end():
    k = node("Kai")
    return f"{k.total} bright ones, after {k.last:.0f} ms"`,
      ),
      'The same answer, in a fifth of the time. With 20 TB in place of twelve pictures, it’s minutes in place of hours.',
    ),
  ],
  2063: [
    hands(
      'Follow the notes',
      'Twelve flashes, four machines. Press the button to go through the steps, and watch the colored notes. Then add up at home first.',
      sim(
        'threesteps',
        {},
        'Count by *kind*, go through all steps to the end, and let at most *8 notes* travel.',
        'by>=1 by<=1 stage>=3 sent<=8',
      ),
      'With twelve flashes, you save four notes. With ten million flashes and three kinds, you send twelve notes instead of ten million.',
    ),
    hands(
      'The average of the averages',
      'The Andes had eight nights, the Cape had two. Each site sends its average, and the program takes the average of both. Is that right?',
      js(
        `const nights = {
  andes: [200, 210, 190, 200, 205, 195, 200, 200],
  cape: [900, 1100],
}
const sum = list => list.reduce((a, b) => a + b, 0)
const sendBoth = false             // try true

// this part runs at each site
const notes = Object.values(nights).map(list => sendBoth
  ? { sum: sum(list), n: list.length }
  : { sum: sum(list) / list.length, n: 1 })

// and this part runs once, at the end
const average = sum(notes.map(x => x.sum))
              / sum(notes.map(x => x.n))
const right = sum(Object.values(nights).flat()) / 10

console.log("flashes per night:", average)
console.log(average === right ? "correct" : "should be " + right)`,
        'Send the sum and the number of nights. Set `sendBoth` to `true`.',
        'const sendBoth = false ~> const sendBoth = true ',
        'flashes per night: 360\ncorrect',
      ),
      'The two nights at the Cape counted as much as eight in the Andes. This mistake is hidden in more reports than you’d like to know.',
    ),
  ],
  2064: [
    hands(
      'Seven are waiting for one',
      'Eight machines share the work, and machine 5 is slow. Cut the work into more pieces. Then let the idle ones do the last tasks again.',
      sim(
        'lastone',
        {},
        'With a machine that’s *5 times* slower: finish within *140 minutes*, and do at most *2 percent* of the work twice.',
        'slow>=5 end<=140 extra<=2',
      ),
      'You never repaired machine 5, and you didn’t even have to find out which one it was.',
    ),
    hands(
      'Give the last task to someone else',
      'The boss has four tasks for three workers. Cy’s computer is ill. After a while, the boss notices that one task is missing.',
      cluster(
        `backup_after = None                  # try 120 (ms)

class Boss(Node):
    def on_free(self, sender, done=None):
        if done and done not in self.done:
            self.done.append(done)
            self.last = now()
        if self.pile:
            task = self.pile.pop(0)
            self.send(sender, "work", task)
            if backup_after:
                self.after(backup_after, "check", task)
        else:
            self.idle.append(sender)

    def check(self, task):
        if task not in self.done and self.idle:
            print("somebody else, please:", task)
            self.send(self.idle.pop(0), "work", task)`,
        'Give a task out again if it isn’t done after 120 ms. Set `backup_after` to `120`.',
        'backup_after = None  ~> backup_after = 120   ',
        'all 4 tasks done after 202 ms',
        `class Worker(Node):
    def on_work(self, sender, task):
        self.after(500 if self.name == "Cy" else 50, "ready", task)
    def ready(self, task):
        self.send("Boss", "free", task)
def scene():
    Boss.start = lambda self: (setattr(self, "pile", ["t1", "t2", "t3", "t4"]), setattr(self, "done", []), setattr(self, "idle", []), setattr(self, "last", 0))
    machines(Boss, "Boss")
    machines(Worker, "Ada Bo Cy")
    delay(10)
    for i, n in enumerate(["Ada", "Bo", "Cy"]):
        at(i, n, "send", "Boss", "free")
    watch("done")
def end():
    b = node("Boss")
    return f"all {len(b.done)} tasks done after {b.last:.0f} ms"`,
      ),
      'Cy finished as well, much later, and the boss just shrugged. The result was already there.',
    ),
  ],
  2065: [
    hands(
      'The task that ran one and a half times',
      'Task 3 writes its result line by line and dies in the middle. Then it’s started again. Look at the file.',
      python(
        `files = {}
own_name = False                    # try True
result = ["Mira 4", "Vega 2", "Algol 7", "Rigel 1"]

def task(attempt, dies_after):
    name = f"part-3.try-{attempt}" if own_name else "part-3"
    file = files.setdefault(name, [])
    for i, line in enumerate(result):
        if i == dies_after:
            return                  # the machine is gone
        file.append(line)
    if own_name:
        files["part-3"] = files.pop(name)   # rename

task(1, dies_after=2)
task(2, dies_after=None)

total = sum(int(l.split()[1]) for l in files["part-3"])
print(files["part-3"])
print("flashes in all:", total, "(should be 14)")`,
        'Let each attempt write into a file of its own. Set `own_name` to `True`.',
        'own_name = False  ~> own_name = True ',
        'flashes in all: 14',
      ),
      'The half file from the first attempt is still lying around somewhere. Nobody will ever look at it, and that’s all that matters.',
    ),
    hands(
      'The dice have to behave',
      'A task picks 3 of 100 pictures at random for a check. If it runs again after a crash, it should pick the same ones. Otherwise, nobody can check anything.',
      python(
        `from random import seed, sample
from hashlib import sha256

def number_of(name):                # same name, same number
    code = sha256(name.encode()).digest()
    return int.from_bytes(code[:4], "big")

same_dice = False                   # try True
attempts = 0

def pick_three(task):
    global attempts
    attempts += 1
    seed(number_of(task) if same_dice else attempts)
    return sorted(sample(range(100), 3))

first = pick_three("night-2026-12-28")
again = pick_three("night-2026-12-28")
print("first try: ", first)
print("second try:", again)
print("the same:", first == again)`,
        'Start the dice from the name of the task. Set `same_dice` to `True`.',
        'same_dice = False  ~> same_dice = True ',
        'the same: True',
      ),
      'It’s still chance, and nobody could have guessed the numbers. It’s just the same chance every time.',
    ),
  ],
  2066: [
    hands(
      'Cut the Milky Way',
      'Each color is a galaxy or a star. The yellow one is the Milky Way, and it sits on a single machine. Add machines first, and see what that does.',
      sim(
        'heavykey',
        {},
        'No machine has more than *1.5 times* its share, with at most *20* extra sums at the end.',
        'worst<=1.5 steps<=20 steps>=1',
      ),
      'Two heavy keys, eight parts each. The other ten were left alone, and that’s the point.',
    ),
    hands(
      'Salt it, and add up twice',
      'Here’s the same trick in code. The notes go to four machines, by key. Watch the largest pile, and check that the sum is still right.',
      python(
        `notes = ["Milky Way"] * 60 + ["Mira"] * 12 \\
      + ["Vega"] * 10 + ["Rigel"] * 8
parts = 1                           # try 6

piles = {}
for i, name in enumerate(notes):
    salt = i % parts if name == "Milky Way" else 0
    piles.setdefault((name, salt), []).append(1)

machines = [0, 0, 0, 0]             # the emptiest one next
for pile in sorted(piles.values(), key=len, reverse=True):
    machines[machines.index(min(machines))] += len(pile)
print("work per machine:", machines)

total = {}                          # add up once more
for (name, salt), ones in piles.items():
    total[name] = total.get(name, 0) + sum(ones)
print("Milky Way:", total["Milky Way"])`,
        'Split the Milky Way into six parts. Set `parts` to `6`.',
        'parts = 1  ~> parts = 6  ',
        '/work per machine: \\[2\\d, 2\\d, 2\\d, 2\\d\\]\\nMilky Way: 60/',
      ),
      'The slowest machine had 60 notes before, and now it has 28 at most. The answer didn’t change by a single flash.',
    ),
  ],
  2067: [
    hands(
      'Let the planner think',
      'The question stays the same. You only decide which tricks the planner may use. The bars show how much each step has to carry.',
      sim(
        'askplan',
        {},
        'Get the answer within *1.5 seconds*, with only *two* tricks.',
        'seconds<=1.5 tricks<=2',
      ),
      'The third trick would hardly have helped anymore. After the other two, there was nothing left to send.',
    ),
    hands(
      'Build a tiny planner',
      'A plan is just a list of steps. This planner looks for a filter and moves it forward, if that doesn’t change the answer. Count how much work is left.',
      python(
        `flashes = [{"star": i, "bright": i * 7 % 100}
           for i in range(1000)]
work = 0
def sharpen(f):                     # takes a long time
    global work
    work += 1
    return dict(f, sharp=True)

steps = [("change", sharpen),
         ("keep", lambda f: f["bright"] > 95)]
optimize = False                    # try True

if optimize:                        # filters go first
    steps.sort(key=lambda step: step[0] != "keep")

for kind, do in steps:
    if kind == "keep":
        flashes = [f for f in flashes if do(f)]
    else:
        flashes = [do(f) for f in flashes]
print(len(flashes), "flashes,", work, "were sharpened")`,
        'Allow the planner to move the filter. Set `optimize` to `True`.',
        'optimize = False  ~> optimize = True ',
        '40 flashes, 40 were sharpened',
      ),
      'It may only do that because sharpening doesn’t change the brightness. Checking such things is the real work of a planner.',
    ),
  ],
  2068: [
    hands(
      'Pack the machines yourself',
      'Eight jobs need cores and memory. Tap a job, then a machine. The two buttons below let simple rules do it.',
      sim(
        'packit',
        {},
        'Put all *eight* jobs on just *three* machines. Do it by hand, because neither of the two rules gets there.',
        'placed>=8 machines<=3 you>=1',
      ),
      'You had to look at both sizes at once. For a few thousand jobs, nobody finds the perfect solution, and a good one is enough.',
    ),
    hands(
      'Take turns',
      'Elin has put eight tasks into the line, then Kai arrives with one, and Thabo with two. Two machines work through it. Look at how long Kai has to wait.',
      js(
        `const tasks = [
  ...Array(8).fill("Elin"), "Kai", "Thabo", "Thabo",
]
const fair = false                 // try true

function order(all) {
  if (!fair) return all            // first come, first served
  const lines = new Map()
  for (const who of all)
    lines.set(who, [...(lines.get(who) || []), who])
  const out = []
  while (out.length < all.length)  // one from each line
    for (const line of lines.values())
      if (line.length) out.push(line.shift())
  return out
}
const plan = order(tasks)
console.log(plan.join(" "))
const round = Math.floor(plan.indexOf("Kai") / 2) + 1
console.log("Kai’s turn is in round", round)`,
        'Give each of them a line of their own. Set `fair` to `true`.',
        'const fair = false ~> const fair = true ',
        'Kai’s turn is in round 1',
      ),
      'Elin’s last task is done at the same time as before. Kai got the answer four rounds earlier, and it didn’t cost anybody anything.',
    ),
  ],
  2069: [
    hands(
      'Sixty hours and ten thousand dollars',
      'Fifteen million pictures. Decide how many machines you take, how many of them may be taken away from you, and how you cut the work.',
      sim('wholesky', {}, 'Be done within *60 hours*, for at most *$10,000*.', 'hours<=60 cost<=10000'),
      'Cheap machines and small tasks belong together. Either one alone would have ruined the weekend.',
    ),
    hands(
      'Save your place',
      'A long task has 200 steps. The machine is taken away four times. Each time, it goes on where it last saved its place, and saving takes as long as two steps.',
      python(
        `from random import seed, randint

seed(5)
save_every = 1000                  # never. Try 10
gone_at = [randint(40, 190) for _ in range(4)]

step = saved = spent = 0
while step < 200:
    if gone_at and spent > 60 + 90 * (4 - len(gone_at)):
        gone_at.pop()
        print(f"taken away at step {step}, back to {saved}")
        step = saved               # start again from there
    step += 1
    spent += 1
    if step % save_every == 0:
        saved = step
        spent += 2                 # saving takes time, too

print("done after", spent, "minutes instead of 200")`,
        'Save your place every ten steps. Set `save_every` to `10`.',
        'save_every = 1000                  # never. Try 10 ~> save_every = 10',
        '/done after 2[4-6]\\d minutes/',
      ),
      'Saving cost some time in every round, and it was worth it. If you only lose a few minutes, nobody can really take a machine away from you.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
