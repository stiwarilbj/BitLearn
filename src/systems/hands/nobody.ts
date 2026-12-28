import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, python } from '../../run/model.ts'

export default {
  1999: [
    hands(
      'Start a rumor',
      'Each dot is a server, and one of them has news. In every round, all those who know it tell a few others, chosen by chance. Look at how the green spreads.',
      sim(
        'rumorround',
        {},
        'Among *1,000 servers*, with at least *20 percent* of the messages lost, all of them know it within *8 rounds*.',
        'servers>=1000 lost>=20 all>=1 rounds<=8',
      ),
      'A fifth of the messages is gone, and it hardly matters. Whoever’s missed by one is told by the next.',
    ),
    hands(
      'Six servers gossip',
      'A has news. Every 50 ms, each server that knows it tells one other, chosen by chance. A crashes early on, at 120 ms.',
      cluster(
        `spread = False                       # try True

class Server(Node):
    def start(self):
        self.news = "new" if self.name == "A" else ""
        self.after(50, "gossip")

    def gossip(self):
        # Only the first one, or everybody who knows it?
        if self.news and (spread or self.name == "A"):
            self.send(pick(self.others), "news", self.news)
        self.after(50, "gossip")

    def on_news(self, sender, news):
        self.news = news`,
        'Let everyone who knows it pass it on. Set `spread` to `True`.',
        'spread = False                       # try True ~> spread = True',
        '/^all 5 know it$/',
        `def scene():
    machines(Server, "A B C D E F")
    delay(5, 20)
    crash("A", 120)
    watch("news")
    stop(900)
def end():
    know = sum(n.news == "new" for n in nodes if n.up)
    return "all 5 know it" if know == 5 else f"only {know} of 5 know it"`,
      ),
      'A had time for just two calls. That was enough, because the news no longer belonged to A alone.',
    ),
  ],
  2000: [
    hands(
      'Watch a thousand',
      'Every server wants to know who’s still there. Of all the messages, 5 percent get lost. Find a way that stays quiet, is seldom wrong, and still notices a death soon.',
      sim(
        'watcherround',
        {},
        'With *1,000 servers*: at most *10 messages* a second from each, at most *one* false alarm a day, and a real death is known within *12 s*.',
        'servers>=1000 sends<=10 alarms<=1 notice<=12',
      ),
      'Now go up to 5,000. The load on each one stays the same. That’s the beautiful part.',
    ),
    hands(
      'Could you try for me?',
      'A asks B once a second, but the line from A to B is broken. B is perfectly fine. What does A think?',
      cluster(
        `ask_helpers = False                  # try True

class Server(Node):
    def check(self, who):
        self.alive = False
        self.send(who, "there", self.name)
        self.after(60, "no_answer", who)

    def no_answer(self, who):
        if not self.alive and ask_helpers:
            for friend in "CD":
                self.send(friend, "try_it", who)
        self.after(200, "decide", who)

    def on_try_it(self, sender, who):
        self.send(who, "there", sender)

    def on_there(self, sender, answer_to):
        self.send(answer_to, "yes")

    def on_yes(self, sender):
        self.alive = True`,
        'Let two others try it as well. Set `ask_helpers` to `True`.',
        'ask_helpers = False                  # try True ~> ask_helpers = True',
        'A says: B is alive',
        `def decide(self, who):
    self.verdict = "alive" if self.alive else "dead"
    print(who, "is", self.verdict)
def scene():
    Server.decide = decide
    machines(Server, "A B C D")
    delay(20)
    lose("A>B", 99)
    at(0, "A", "check", "B")
    stop(500)
def end():
    return f"A says: B is {node('A').verdict}"`,
      ),
      'Two extra questions, and a healthy server keeps its job. Without them, B would have been thrown out because of a cable.',
    ),
  ],
  2001: [
    hands(
      'One number for both',
      'Two servers call once a second, one from the same room and one from across the ocean. The curves show how your doubt grows while nothing’s heard.',
      sim(
        'doubtline',
        {},
        'On *both* lines, at most *one* false alarm a day. And the one in the same room is noticed no later than *200 ms* after its pulse was due.',
        'wrong<=1 room<=200',
      ),
      'With a fixed time, there’s no setting that does both. With doubt, the same number means something different on each line.',
    ),
    hands(
      'The line gets worse',
      'In the evening, the pulses come more and more irregularly. The watcher only remembers the last few gaps. How many should it remember?',
      python(
        `from statistics import mean, stdev

remember = 40                    # try 5
calm = [1.00, 1.01, 0.99, 1.02, 0.98] * 8
evening = [1.05, 1.12, 1.25, 1.10, 1.38, 1.22, 1.55, 1.30]

gaps, false_alarms = list(calm), 0
for gap in evening:
    last = gaps[-remember:]
    limit = mean(last) + 6 * stdev(last)
    if gap > limit:
        false_alarms += 1
        print(f"{gap:.2f} s > {limit:.2f} s: dead?!")
    gaps.append(gap)
print("false alarms:", false_alarms)`,
        'Forget the calm morning sooner. Set `remember` to `5`.',
        'remember = 40                    # try 5 ~> remember = 5',
        '/^false alarms: [0-2]$/',
      ),
      'The shorter the memory, the quicker it adapts. If it’s too short, a single quiet minute is enough to make it jumpy again.',
    ),
  ],
  2002: [
    hands(
      'Break a few rows',
      'At the bottom are 16 rows of a copy. Tap them to change them. The tree shows where you have to look, and gray means that nobody has to look there at all.',
      sim(
        'hashtree',
        {},
        '*3 rows* or more are different, and still, *11 fingerprints* are enough to find them all.',
        'changed>=3 sent<=11',
      ),
      'Mistakes that are close together are cheap to find. Luckily, they often are, because a crash usually hits rows that were written one after the other.',
    ),
    hands(
      'Build the tree',
      'Eight rows, two copies. Each step puts two fingerprints together to make one, until there’s only the top. Then the search goes back down.',
      python(
        `from binascii import crc32
rome = ["Ana 12", "Ben 7", "Cleo 3", "Dan 9",
        "Eve 5", "Finn 1", "Gina 8", "Hugo 2"]
oslo = list(rome)
oslo[5] = "Finn 7"               # try "Finn 1"

def tree(rows):
    level = [crc32(r.encode()) for r in rows]
    levels = [level]
    while len(level) > 1:
        level = [crc32(f"{a}{b}".encode())
                 for a, b in zip(level[::2], level[1::2])]
        levels.append(level)
    return levels[::-1]          # the top first
place = 0
for a, b in zip(tree(rome), tree(oslo)):
    place *= 2
    if len(a) > 1 and a[place] == b[place]:
        place += 1
    same = a[place] == b[place]
    print(len(a), "in the row, place", place, "same" if same else "!=")
print("all the same" if same else f"look at {oslo[place]!r}")`,
        'Repair the row in Oslo, and compare again. Set `oslo[5]` to `"Finn 1"`.',
        'oslo[5] = "Finn 7"               # try "Finn 1" ~> oslo[5] = "Finn 1"',
        'all the same',
      ),
      'One wrong digit changes the fingerprint of its row, of its pair, of its half, and of the top. That’s why the top knows about everything.',
    ),
  ],
  2003: [
    hands(
      'Calls around the circle',
      'The purple server wants to reach the yellow one. It can only call the numbers in its own phone book, and whoever answers passes it on in the same way.',
      sim(
        'phonering',
        {},
        'Among *1,024 servers*, every call arrives in *10 steps* or fewer. And no phone book has more than *10 numbers*.',
        'servers>=1024 worst<=10 book<=10',
      ),
      'Twice as many servers would only need one more number, and one more step. The internet could grow for a long time that way.',
    ),
    hands(
      'Somebody hangs up',
      'In this circle of 32, some computers have disappeared without saying a word. A call always takes the longest jump that still works.',
      python(
        `spare = 1                        # try 3
gone = {9, 10, 30}
computers = 32
book = [1, 2, 4, 8, 16] + list(range(1, spare + 1))

def call(goal):
    at, way = 0, [0]
    while at != goal:
        jumps = [b for b in book if b <= (goal - at) % computers
                 and (at + b) % computers not in gone]
        if not jumps:
            return way, "stuck"
        at = (at + max(jumps)) % computers
        way.append(at)
    return way, "arrived"

for goal in (11, 25, 31):
    way, how = call(goal)
    print(goal, how, way)`,
        'Let each one also know the next three neighbors. Set `spare` to `3`.',
        'spare = 1                        # try 3 ~> spare = 3',
        '/^11 arrived/',
      ),
      'If a number’s dead, the next smaller jump usually helps. Right before the goal, there’s none left. That’s why real systems keep a few direct neighbors as a reserve.',
    ),
  ],
  2004: [
    hands(
      'Three photos, 300 coins',
      'The lines are coins on their way from one town to another. The squares are the photos, and you decide when each one’s taken. Yellow was on its way, and red doesn’t fit.',
      sim(
        'coinphoto',
        {},
        'The photos are at least *30 ms* apart, some coins are *on their way*, and still, there are exactly *300*.',
        'apart>=30 way>=1 off<=0',
      ),
      'Try the note: whoever takes a photo tells the others. After that, you can move the photos however you like, and no red line ever comes up.',
    ),
    hands(
      'The note travels along',
      'Three branches send each other coins all the time. At 100 ms, Rome begins the count and sends a note to the others.',
      cluster(
        `count_the_way = False                # try True

class Branch(Node):
    def photo(self):
        if self.saved is None:
            self.saved = self.coins
            self.tell("note")            # after it, only new coins

    def on_note(self, sender):
        self.photo()
        self.noted.append(sender)

    def on_coins(self, sender, much):
        self.coins += much
        # My photo's taken, but this was sent before theirs
        if self.saved is not None and sender not in self.noted:
            if count_the_way:
                self.on_way += much`,
        'Also write down what was on its way. Set `count_the_way` to `True`.',
        'count_the_way = False                # try True ~> count_the_way = True',
        '/^counted 300 of 300$/',
        `def pay(self):
    much = between(1, 9)
    if self.coins >= much:
        self.coins -= much
        self.send(pick(self.others), "coins", much)
    if now() < 400:
        self.after(15, "pay")
def begin(self):
    self.coins, self.saved, self.on_way, self.noted = 100, None, 0, []
    self.after(5, "pay")
def scene():
    Branch.start, Branch.pay = begin, pay
    seed(3)
    machines(Branch, "Rome Oslo Cairo")
    delay(20, 60)
    in_order()
    at(100, "Rome", "photo")
    watch("coins saved on_way")
    stop(700)
def end():
    return f"counted {sum(n.saved + n.on_way for n in nodes)} of 300"`,
      ),
      'The branches never stopped paying. The note is like a line in the stream: whatever’s ahead of it belongs in the photo.',
    ),
  ],
  2005: [
    hands(
      'Share the cake',
      'Each bar is what one server holds. Press the button, and everyone shares equally with somebody else. Watch how quickly the bars even out.',
      sim(
        'halfshares',
        {},
        '*100 servers*, and within *12 rounds*, at least *95 percent* of them know how many they are.',
        'servers>=100 good>=95 rounds<=12',
      ),
      'Now let 5 percent of the answers get lost. In the end, all of them agree again. Only that they’re all wrong.',
    ),
    hands(
      'Add up without asking',
      'Three servers count clicks, each for itself. Now and then, they show each other their lists. Some lists come twice, and some come late.',
      python(
        `add_up = True                    # try False

class Counter:
    def __init__(self, name):
        self.name, self.seen = name, {"A": 0, "B": 0, "C": 0}
    def click(self, times):
        self.seen[self.name] += times
    def hear(self, other):
        for who, n in other.items():
            if add_up:
                self.seen[who] += n
            else:
                self.seen[who] = max(self.seen[who], n)

a, b, c = Counter("A"), Counter("B"), Counter("C")
a.click(12); b.click(9); c.click(3)
for _ in range(2):               # each list arrives twice
    for x, y in ((a, b), (b, c), (c, a), (a, c), (b, a)):
        x.hear(y.seen)
for one in (a, b, c):
    print(one.name, one.seen, "total", sum(one.seen.values()))`,
        'Take the larger number in each place in place of adding them. Set `add_up` to `False`.',
        'add_up = True                    # try False ~> add_up = False',
        "A {'A': 12, 'B': 9, 'C': 3} total 24",
      ),
      'Hearing the same thing twice doesn’t change a maximum. That’s the whole secret of these counters, and they’re called G-counters.',
    ),
  ],
  2006: [
    hands(
      'Is it burning?',
      'Every dot is a small box in a tree. The red one has noticed the fire, and the yellow square is the tower. Decide how far they call and how long they sleep.',
      sim(
        'sensorwoods',
        {},
        '*20 percent* of the boxes are broken. The tower knows within *30 s*, and the batteries last *365 days*.',
        'dead>=20 time<=30 days>=365',
      ),
      'Set the range to 110 m and look for the gap. A few meters decide whether the forest is one group or two.',
    ),
    hands(
      'False alarm?',
      'A thermometer can be broken, and one in the sun shows too much. So a box asks its neighbors before it reports a fire.',
      cluster(
        `needed = 1                           # try 2

class Box(Node):
    def measure(self):
        if self.heat > 60:
            self.yes = 1                 # I think so
            self.tell("hot_too")
            self.after(100, "decide")

    def on_hot_too(self, sender):
        if self.heat > 60:
            self.send(sender, "me_too")

    def on_me_too(self, sender):
        self.yes += 1

    def decide(self):
        if self.yes >= needed:
            print("FIRE!")
            self.send("Tower", "fire")`,
        'Report a fire only if another box feels it as well. Set `needed` to `2`.',
        'needed = 1                           # try 2 ~> needed = 2',
        '/^1 real alarm, 0 false$/',
        `warm = {"A": 22, "B": 71, "C": 24, "D": 25}
class Tower(Node):
    def start(self):
        self.calls = []
    def on_fire(self, sender):
        self.calls.append(now())
def set_heat(self, heat):
    self.heat = heat
def scene():
    Box.start = lambda self: setattr(self, "heat", warm[self.name])
    Box.set_heat = set_heat
    machines(Box, "A B C D")
    machines(Tower, "Tower")
    delay(10)
    at(50, "B", "measure")
    at(400, "C", "set_heat", 80)
    at(400, "D", "set_heat", 90)
    at(450, "C", "measure")
    watch("heat")
    stop(800)
def end():
    calls = node("Tower").calls
    false = sum(t < 400 for t in calls)
    real = min(1, sum(t >= 400 for t in calls))
    return f"{real} real alarm, {false} false"`,
      ),
      'B is sitting in the sun, and nobody else is hot. Two witnesses are enough here. If witnesses can *lie*, you’ll need more. That’s coming up next.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
