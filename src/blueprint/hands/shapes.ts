import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, python, sql } from '../../run/model.ts'

export default {
  2022: [
    hands(
      'Switch off a server',
      'Twelve visitors have a list of favorite stars. Pull the plug on one of the servers. Then try the same with the lists in another place.',
      sim(
        'remembers',
        {},
        'Switch off *three servers and a store*, and nobody loses a list.',
        'off>=4 lost<=0',
      ),
      'The store now carries all the weight. That’s why there are two of them, and why you’ll spend a whole unit on how to build one.',
    ),
    hands(
      'A finder that picks up where it left off',
      'The finder goes through pictures one by one and crashes after the third. The next one shouldn’t start from the beginning. Look at which pictures get checked twice.',
      cluster(
        `write_it_down = False           # try True

class Finder(Node):
    def start(self):
        self.next = self.disk.get("next", 1)
        self.after(50, "check")

    def check(self):
        if self.next > 5:
            return
        print("checks picture", self.next)
        checked.append(self.next)
        self.next += 1
        if write_it_down:
            self.disk["next"] = self.next
        self.after(50, "check")`,
        'Note the progress on the disk after each picture. Set `write_it_down` to `True`.',
        'write_it_down = False  ~> write_it_down = True ',
        '5 checks for 5 pictures',
        `checked = []
def scene():
    checked.clear()
    machines(Finder, "Finder")
    crash("Finder", at=170)
    restart("Finder", at=250)
    watch("next")
    stop(700)
def end():
    return f"{len(checked)} checks for 5 pictures"`,
      ),
      'Now you can kill it whenever you like. A program that forgets, plus one small note in a safe place, is as good as one that remembers.',
    ),
  ],
  2023: [
    hands(
      'Three shapes and a power cut',
      'Pick who may accept a change, and look at how long each site waits. Then switch off the power in Palma.',
      sim(
        'whosays',
        {},
        'Palma is *without power*. At least *four* sites can still change things, and no two changes can clash.',
        'dark>=1 able>=4 clash<=0',
      ),
      'That’s the strength of a system without a boss: there’s nobody who could be missing. In exchange, every change needs two others.',
    ),
    hands(
      'Two bosses, one entry',
      'Andes and Cape both add something to the same star, and then they tell each other. With the rule “the last one wins”, look at what’s left in the end.',
      cluster(
        `keep_both = False                  # try True

class Site(Node):
    def start(self):
        self.notes = []

    def add(self, note):
        self.notes = self.notes + [note]
        self.tell("mine", self.notes)

    def on_mine(self, sender, theirs):
        if keep_both:
            self.notes = sorted(set(self.notes) | set(theirs))
        else:
            self.notes = theirs    # the last one wins`,
        'Merge the two lists instead of replacing one. Set `keep_both` to `True`.',
        'keep_both = False  ~> keep_both = True ',
        '/Andes: bright, red[^]*Cape: bright, red/',
        `def scene():
    machines(Site, "Andes Cape")
    at(0, "Andes", "add", "bright")
    at(5, "Cape", "add", "red")
    watch("notes")
def end():
    return "\\n".join(n.name + ": " + ", ".join(n.notes) for n in nodes)`,
      ),
      'In the first run, they’ve even swapped their notes, and both think they’re up to date. A merge has to give the same result in every order.',
    ),
  ],
  2024: [
    hands(
      'Send the servers home',
      'The dashed line shows how many servers are needed. By day, it’s 4, and from 20:00 it’s 24. Try to save money by day without being late in the evening.',
      sim(
        'diskshare',
        {},
        'Use at most *300 server hours* a day, be ready *at 20:00*, and keep a read below *25 ms*.',
        'hours<=300 late<=0 slow<=25 short<=0',
      ),
      'Nothing has to move, so the servers can come and go. The cache makes up for the longer way.',
    ),
    hands(
      'One question, three servers',
      'The flashes are spread over three servers, so each table holds only a part. The program asks all of them and puts the answers together. Watch out for the average.',
      sql(
        `WITH answers AS (          -- each server answers alone
  SELECT count(*) AS n, avg(bright) AS mean FROM server_1
  UNION ALL
  SELECT count(*), avg(bright) FROM server_2
  UNION ALL
  SELECT count(*), avg(bright) FROM server_3
)
SELECT sum(n) AS flashes,
       round(avg(mean), 1) AS brightness  -- weigh it
FROM answers;`,
        'Server 3 has only one flash, but counts as much as the others. Weigh each mean by its `n`.',
        'round(avg(mean), 1) AS ~> round(sum(n * mean) / sum(n), 1) AS',
        '7 | 6',
        `CREATE TABLE server_1 (star, bright);
INSERT INTO server_1 VALUES ('Mira', 4), ('Vega', 5), ('Algol', 3);
CREATE TABLE server_2 (star, bright);
INSERT INTO server_2 VALUES ('Deneb', 4), ('Rigel', 5), ('Spica', 3);
CREATE TABLE server_3 (star, bright);
INSERT INTO server_3 VALUES ('Nova', 18);`,
      ),
      'If the data is spread out, every question needs two parts: what each server does alone, and how the results fit together.',
    ),
  ],
  2025: [
    hands(
      'Let the brain go to lunch',
      'The brain is away for a while. At first, the hands ask it before every request. Change that, and mind server 7, which dies at 22:00.',
      sim(
        'brainaway',
        { away: 30 },
        'The brain is away for *3 hours*, and at least *99 percent* of the requests get an answer. A plan is valid for *4 hours* at most.',
        'away>=180 served>=99 stale<=240',
      ),
      'The longer a plan is valid, the longer the brain can be away. But if you take someone’s key away, that also takes effect just as late.',
    ),
    hands(
      'Go on with yesterday’s plan',
      'The gate passes pictures on to a worker. It asks the brain who that is. At 200 ms the brain crashes, and the requests keep coming.',
      cluster(
        `use_last_plan = False              # try True

class Gate(Node):
    def start(self):
        self.plan, self.done = None, 0

    def picture(self, name):
        if self.plan and use_last_plan:
            self.send(self.plan, "work", name)
        self.send("Brain", "who_works", name)

    def on_answer(self, sender, worker, name):
        if not (self.plan and use_last_plan):
            self.send(worker, "work", name)
        self.plan = worker

    def on_done(self, sender):
        self.done += 1`,
        'Let the gate remember the last answer. Set `use_last_plan` to `True`.',
        'use_last_plan = False  ~> use_last_plan = True ',
        '6 of 6 pictures',
        `class Brain(Node):
    def on_who_works(self, sender, name):
        self.send(sender, "answer", "Worker", name)
class Worker(Node):
    def on_work(self, sender, name):
        self.send(sender, "done")
def scene():
    machines(Gate, "Gate")
    machines(Brain, "Brain")
    machines(Worker, "Worker")
    delay(10)
    for i in range(6):
        at(i * 80, "Gate", "picture", "P" + str(i + 1))
    crash("Brain", at=200)
    watch("done")
def end():
    return f"{node('Gate').done} of 6 pictures"`,
      ),
      'The gate still asks each time, but it no longer waits for the answer. When the brain is back, the plan is fresh again.',
    ),
  ],
  2026: [
    hands(
      'One poisoned request',
      'A request makes every server crash that touches it. Its user tries again and again. Tap a user to hand it over, and then cut the servers into cells.',
      sim(
        'cellular',
        {},
        'Find a way in which the poisoned request hits at most *two* of the 48 users, including the one who sent it.',
        'down<=2',
      ),
      'Twelve servers can be put into 66 different pairs. So hardly anyone has exactly the same pair as you. This trick is called shuffle sharding.',
    ),
    hands(
      'How many share your fate?',
      'Each user gets some of the servers at random. The program counts how many others have exactly the same ones and would go down with them.',
      python(
        `import random
from itertools import combinations
random.seed(3)

servers = 8
each = 1                      # servers per user, try 2
users = 1000

ways = list(combinations(range(servers), each))
hand = [random.choice(ways) for _ in range(users)]

same = sum(h == hand[0] for h in hand)
print(len(ways), "different hands")
print(round(same / users * 100, 1), "% go down together")`,
        'Give every user *two* of the eight servers. Set `each` to `2`.',
        'each = 1   ~> each = 2   ',
        '/^28 different hands\\n[2-4]\\.\\d %/',
      ),
      'The same eight servers, and suddenly there are 28 hands in place of 8. With four each, there would be 70.',
    ),
  ],
  2027: [
    hands(
      'The receiver is asleep',
      'The camera reports three pictures, but the finder is off until 400 ms. First, the camera calls directly. Then it leaves a note on a board.',
      cluster(
        `use_board = False                  # try True

class Camera(Node):
    def picture(self, name):
        self.send("Board" if use_board else "Finder", "new", name)

class Board(Node):
    def start(self):
        self.disk.setdefault("notes", [])

    def on_new(self, sender, name):
        self.disk["notes"].append(name)

    def on_give_me(self, sender):      # the reader comes to us
        for name in self.disk["notes"]:
            self.send(sender, "new", name)
        self.disk["notes"] = []`,
        'Put the board in between. Set `use_board` to `True`.',
        'use_board = False  ~> use_board = True ',
        "checked: ['M31', 'M42', 'M51']",
        `checked = []
class Finder(Node):
    def start(self):
        self.look()
    def look(self):
        self.send("Board", "give_me")
        self.after(150, "look")
    def on_new(self, sender, name):
        checked.append(name)
def scene():
    checked.clear()
    machines(Camera, "Camera")
    machines(Board, "Board")
    machines(Finder, "Finder")
    crash("Finder", at=10)
    restart("Finder", at=400)
    for i, name in enumerate(["M31", "M42", "M51"]):
        at(50 + i * 80, "Camera", "picture", name)
    watch("disk.notes")
    stop(520)
def end():
    return "checked: " + str(checked)`,
      ),
      'The camera never knew that anything was wrong. The two only have to agree on what a note looks like.',
    ),
    hands(
      'A chain is as good as all its links',
      'Each service is there 99.9 percent of the time. If one asks the next and waits, the gaps add up. Find out what a long chain really promises.',
      python(
        `each_is_up = 0.999
asked_and_waited_for = 12       # try 3

chain = each_is_up ** (asked_and_waited_for + 1)
hours_down = (1 - chain) * 365 * 24

print("alone:", round((1 - each_is_up) * 8760, 1), "hours a year")
print("with the chain:", round(hours_down, 1), "hours a year")`,
        'Nine of the twelve can be told with a note. Set `asked_and_waited_for` to `3`.',
        'asked_and_waited_for = 12  ~> asked_and_waited_for = 3  ',
        'with the chain: 35',
      ),
      'You didn’t improve a single service. You only stopped waiting for nine of them.',
    ),
  ],
  2028: [
    hands(
      'Start from zero',
      'The whole building was without power. A service starts as soon as everything it needs is running. Tap an arrow to make it dashed: then that service starts even without the other one.',
      sim('startorder', {}, 'Get all *eight* running, and change *only one* arrow.', 'up>=8 soft<=1'),
      'There were two circles, and they shared a few arrows. That’s why one change was enough, if it was the right one.',
    ),
    hands(
      'What goes down with it?',
      'Somebody wants to restart a service and asks what else will stop. The table knows who needs whom. The query follows the arrows, as far as they go.',
      sql(
        `WITH RECURSIVE down(name, steps) AS (
  SELECT 'disks', 0              -- try 'login'
  UNION
  SELECT needs.service, steps + 1
  FROM needs
  JOIN down ON needs.other = down.name
)
SELECT name, min(steps) AS steps
FROM down
GROUP BY name ORDER BY steps, name;`,
        'What happens if only the login service restarts? Replace `disks` with `login`.',
        "SELECT 'disks', 0  ~> SELECT 'login', 0  ",
        '/^(?![^]*catalog)[^]*website \\| 1/',
        `CREATE TABLE needs (service, other);
INSERT INTO needs VALUES
 ('website', 'catalog'), ('website', 'login'),
 ('login', 'catalog'), ('catalog', 'disks'),
 ('alarm', 'login'), ('disks', 'network'),
 ('sky map', 'website');`,
      ),
      'You can only answer this if somebody writes the arrows down. Better yet, let a program collect them from the running system.',
    ),
  ],
  2029: [
    hands(
      'Three sketches, one bad night',
      'Pick a sketch and let something happen. Then let all three things happen in the same night, which is exactly what they like to do.',
      sim(
        'wallsketch',
        {},
        'All *three* troubles at once, and at least *three* telescopes still know what to do.',
        'troubles>=3 working>=3',
      ),
      'With cells, each mountain only has its own troubles. That works because no telescope needs to know what the others are doing.',
    ),
    hands(
      'Numbers without a boss',
      'Both sites give out catalog numbers, and the line between them is cut. Each one counts on by itself. Look at the result, and then put a letter in front.',
      cluster(
        `own_letter = False                 # try True

class Site(Node):
    def start(self):
        self.last = 0

    def flash(self, star):
        self.last += 1
        letter = self.name[0] + "-" if own_letter else ""
        number = letter + str(self.last)
        print(star, "is", number)
        numbers.append(number)
        self.tell("used", self.last)

    def on_used(self, sender, last):
        if not own_letter:
            self.last = max(self.last, last)`,
        'Let every site count for itself, with its own letter. Set `own_letter` to `True`.',
        'own_letter = False  ~> own_letter = True ',
        'given out twice: nothing',
        `numbers = []
def scene():
    numbers.clear()
    machines(Site, "Andes Cape")
    split("Andes", at=100)
    at(0, "Andes", "flash", "Mira")
    at(150, "Andes", "flash", "Vega")
    at(200, "Cape", "flash", "Algol")
    at(250, "Andes", "flash", "Deneb")
    watch("last")
def end():
    twice = sorted(set(n for n in numbers if numbers.count(n) > 1))
    return "given out twice: " + (", ".join(twice) or "nothing")`,
      ),
      'The sites don’t have to talk to each other at all. If you can split something up in advance, you never have to agree on it.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
