import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2046: [
    hands(
      'Give out the seats',
      'At first, there’s a single seat in Palma. Put more on the mountains. The yellow one leads, and the solid lines show whom it has to wait for.',
      sim(
        'councilmap',
        {},
        'Any *two mountains* may go dark, and a decision still takes at most *90 ms*. You have *five seats*.',
        'dark>=2 ms<=90 seats<=5',
      ),
      'One seat for each mountain. All in one place would be forty times as quick, and gone with a single lightning strike.',
    ),
    hands(
      'Ask one, or ask three',
      'Both programs want the mirror, first the one in the Andes, a moment later the one at the Cape. Seat 1 crashes early. Who gets it?',
      cluster(
        `seats = 1                            # try 3

class Telescope(Node):
    def claim(self, star):
        self.yes = 0
        for seat in council[:seats]:
            self.send(seat, "claim", star)

    def on_yes(self, sender, star):
        self.yes += 1
        if self.yes == seats // 2 + 1:   # more than half
            print("I've got", star)
            owners.append(self.name)

class Seat(Node):
    def on_claim(self, sender, star):
        first = self.disk.setdefault(star, sender)
        if first == sender:              # nobody else yet
            self.send(sender, "yes", star)`,
        'Give the council three seats. Set `seats` to `3`.',
        'seats = 1  ~> seats = 3  ',
        '/Mira belongs to: Andes$/',
        `council, owners = ["S1", "S2", "S3"], []
def scene():
    owners.clear()
    machines(Telescope, "Andes Cape")
    machines(Seat, council[:seats])
    crash("S1", at=10)
    at(0, "Andes", "claim", "Mira")
    at(15, "Cape", "claim", "Mira")
    watch("disk.Mira")
def end():
    return "Mira belongs to: " + (", ".join(owners) or "nobody, ever")`,
      ),
      'Two of three said yes, and that was enough. The Cape was refused by both, so there’s no way it could think it had won.',
    ),
  ],
  2047: [
    hands(
      'Two people, one plan',
      'Pilar and Elin add stars to tonight’s plan. Each of them writes back what they last read, plus one star. Let both write without reading again.',
      sim(
        'truthtree',
        {},
        'With the *version check*: get *four stars* on the plan, have at least *one* attempt refused, and lose *nothing*.',
        'check>=1 entries>=4 refused>=1 lost<=0',
      ),
      'The refusal was the good news. Without it, a star would have disappeared, and you’d have found out tomorrow.',
    ),
    hands(
      'Who’s still here?',
      'Each finder puts a note into `/alive`. Then finder 2 crashes, without a word. The list should be right without anybody cleaning up.',
      js(
        `const tree = {}
const temporary = false            // try true

function put(path, value, owner) {
  tree[path] = { value, owner: temporary ? owner : null }
}
function list(folder) {
  return Object.keys(tree).filter(p => p.startsWith(folder))
}
// The council does this if no sign of life comes anymore
function gone(owner) {
  for (const path of Object.keys(tree))
    if (tree[path].owner === owner) delete tree[path]
}
put("/alive/finder-1", "Andes", "finder-1")
put("/alive/finder-2", "Cape", "finder-2")
put("/alive/finder-3", "Hilo", "finder-3")

gone("finder-2")                   // it crashes
console.log(list("/alive").length, "finders:")
console.log(list("/alive").join("\\n"))`,
        'Tie each note to the program that wrote it. Set `temporary` to `true`.',
        'const temporary = false ~> const temporary = true ',
        '2 finders:\n/alive/finder-1\n/alive/finder-3',
      ),
      'The dead don’t clean up after themselves. So the note has to know whose it is.',
    ),
  ],
  2048: [
    hands(
      'Set the length of the lock',
      'Program A dies after 21 seconds, at the dotted line. The yellow bar shows how long the lock still belongs to it. Find a length that suits everybody.',
      sim(
        'leaseline',
        {},
        'After a crash, nobody works for at most *12 seconds*. Taken away by mistake at most *0.5 times* a night. At most *200 messages* a second.',
        'gap<=12 wrong<=0.5 messages<=200',
      ),
      'Twelve seconds, extended every three. Four chances before it’s over: one of them will get through.',
    ),
    hands(
      'The crash with the key',
      'Ana gets the lock and crashes. Ben has been waiting for a while. The keeper doesn’t know what happened to Ana, only that it’s quiet.',
      cluster(
        `lease = None                      # try 150 (ms)

class Keeper(Node):
    def on_want(self, sender):
        if self.holder is None:
            self.give(sender)
        else:
            self.line.append(sender)

    def give(self, who):
        self.holder = who
        self.turn += 1
        self.send(who, "yours")
        if lease:
            self.after(lease, "over", self.turn)

    def over(self, turn):
        if turn == self.turn:          # nobody extended it
            self.holder = None
            if self.line:
                self.give(self.line.pop(0))`,
        'Let the lock run out after 150 ms. Set `lease` to `150`.',
        'lease = None  ~> lease = 150   ',
        'Ben has the lock',
        `class Program(Node):
    def start(self):
        self.lock = False
    def on_yours(self, sender):
        self.lock = True
def scene():
    Keeper.start = lambda self: (setattr(self, "holder", None), setattr(self, "line", []), setattr(self, "turn", 0))
    machines(Keeper, "Keeper")
    machines(Program, "Ana Ben")
    at(0, "Ana", "send", "Keeper", "want")
    at(30, "Ben", "send", "Keeper", "want")
    crash("Ana", at=80)
    watch("holder lock")
def end():
    return "Ben has the lock" if node("Ben").lock else "Ben is still waiting"`,
      ),
      'Nobody had to find out whether Ana was dead. The keeper only had to look at the clock.',
    ),
  ],
  2049: [
    hands(
      'Find the worst moment for a nap',
      'A checks the lock at second 4 and turns the mirror at second 6. Let it fall asleep somewhere, and watch who has the mirror in the end.',
      sim(
        'sleepyguard',
        {},
        'Find a nap that does *harm*. Then protect the mirror, so that A’s command is *refused* by its number.',
        'refused>=1 wrong<=0 nap>=5',
      ),
      'Only the second between checking and doing is dangerous. That’s exactly why this mistake is found so rarely, and so late.',
    ),
    hands(
      'Teach the mirror to count',
      'Ana gets the mirror and freezes. The time runs out, and Ben gets it. Then Ana wakes up and carries on.',
      cluster(
        `compare = False                       # try True

class Program(Node):
    def on_yours(self, sender, number):
        self.number = number
        self.after(30, "turn")            # it’s mine, so…

    def turn(self):
        star = {"Ana": "Mira", "Ben": "Vega"}[self.name]
        self.send("Mirror", "look_at", star, self.number)

class Mirror(Node):
    def on_look_at(self, sender, star, number):
        if compare and number < self.highest:
            print("number", number, "is too old")
            return
        self.highest = number
        self.star = star`,
        'Let the mirror compare the numbers. Set `compare` to `True`.',
        'compare = False  ~> compare = True ',
        'the mirror looks at Vega',
        `class Keeper(Node):
    def start(self):
        self.number = 32
    def give(self, who):
        self.number += 1
        self.send(who, "yours", self.number)
def scene():
    Mirror.start = lambda self: (setattr(self, "highest", 0), setattr(self, "star", None))
    machines(Keeper, "Keeper")
    machines(Program, "Ana Ben")
    machines(Mirror, "Mirror")
    at(0, "Keeper", "give", "Ana")
    pause("Ana", at=30, ms=200)
    at(120, "Keeper", "give", "Ben")
    watch("star highest")
def end():
    return f"the mirror looks at {node('Mirror').star}"`,
      ),
      'The keeper couldn’t have prevented it, and neither could Ana. The mirror could, with a single comparison.',
    ),
  ],
  2050: [
    hands(
      'Ask or be told?',
      'One minute, five changes. The upper row shows the truth, the lower one what a program believes. In between, the network is gone for eight seconds.',
      sim(
        'watchers',
        {},
        'For *1,000* programs or more: at most *100 messages* a second, *no change* missed, and wrong for at most *6 of 60 seconds*.',
        'n>=1000 load<=100 missed<=0 wrong<=6',
      ),
      'Being told is quick and cheap. The bookmark makes it safe as well. You need both halves.',
    ),
    hands(
      'The older note came later',
      'The setting changes twice in quick succession, and the notes take different ways. This is played 200 times. Which setting does the program believe in?',
      cluster(
        `compare_version = False              # try True

class Council(Node):
    def change(self, value):
        self.version += 1
        self.send("Finder", "changed", value, self.version)

class Finder(Node):
    def on_changed(self, sender, value, version):
        if compare_version and version < self.version:
            print("I know something newer")
            return
        self.value = value
        self.version = version`,
        'Ignore a note that’s older than what you know. Set `compare_version` to `True`.',
        'compare_version = False  ~> compare_version = True ',
        '/right\\D+200 of 200/',
        `def scene():
    Council.start = lambda self: setattr(self, "version", 1)
    Finder.start = lambda self: (setattr(self, "value", "old"), setattr(self, "version", 1))
    machines(Council, "Council")
    machines(Finder, "Finder")
    delay(5, 80)
    at(0, "Council", "change", "100")
    at(30, "Council", "change", "200")
    watch("value version")
    runs(200, good="right")
def end():
    return "right" if node("Finder").value == "200" else "wrong for good"`,
      ),
      'Without the version, about one evening in six ends with the old setting. And nobody would ever correct it.',
    ),
  ],
  2051: [
    hands(
      'Wake up the right one',
      'A hundred programs stand in line. Send the leader home a few times, and look at how many others wake up for nothing.',
      sim(
        'waitline',
        {},
        'Change the leader *five* times with at most *20 messages*.',
        'turns>=5 messages<=20',
      ),
      'It was 1,460 messages before, and now it’s ten. Nobody works faster, they just stopped asking.',
    ),
    hands(
      'A line of five',
      'Ada leads, and four others wait. First Ada leaves, then Bo. Count how often somebody is woken.',
      cluster(
        `watching = "the first"            # try "the one before me"

class Program(Node):
    def on_line(self, sender, line):
        spot = line.index(self.name)
        if spot == 0:
            print("I lead!")
        elif watching == "the first":
            self.send("Keeper", "tell_me", line[0])
        else:
            self.send("Keeper", "tell_me", line[spot - 1])

    def on_gone(self, sender, who):
        woken.append(self.name)
        self.send("Keeper", "join")        # who’s left?`,
        'Let each one watch the one in front. Set `watching` to `"the one before me"`.',
        'watching = "the first"  ~> watching = "the one before me"  ',
        '/^woken: 2 times/',
        `woken = []
class Keeper(Node):
    def start(self):
        self.line, self.asked = [], {}
    def on_join(self, sender):
        if sender not in self.line:
            self.line.append(sender)
        self.send(sender, "line", list(self.line))
    def on_tell_me(self, sender, who):
        self.asked.setdefault(who, []).append(sender)
    def leave(self, who):
        self.line.remove(who)
        for one in self.asked.pop(who, []):
            self.send(one, "gone", who)
def scene():
    woken.clear()
    machines(Keeper, "Keeper")
    machines(Program, "Ada Bo Cy Dee Eva")
    for i, n in enumerate(["Ada", "Bo", "Cy", "Dee", "Eva"]):
        at(i * 5, n, "send", "Keeper", "join")
    at(120, "Keeper", "leave", "Ada")
    at(260, "Keeper", "leave", "Bo")
    watch("line")
def end():
    return f"woken: {len(woken)} times ({', '.join(woken)})"`,
      ),
      'Look at the picture: the fan of arrows has become a single one. With five programs, it’s nice. With five thousand, it’s necessary.',
    ),
  ],
  2052: [
    hands(
      'Clean out the council',
      'Over the years, six things have moved in. Look at the bars, and take out what makes it suffer.',
      sim(
        'councilload',
        {},
        'With *five seats*: keep at least *three* things in it, a decision takes at most *3 ms*, and a seat needs at most *100 MB*.',
        'seats>=5 things>=3 ms<=3 mb<=100',
      ),
      'Everything that stayed fits into a few megabytes. The rest wasn’t unimportant, it was just in the wrong place.',
    ),
    hands(
      'Only the address, please',
      'Three small pictures are saved. The council copies everything it holds to all five seats. Try putting in just the address.',
      python(
        `council, store = {}, {}
seats = 5
only_address = False               # try True

picture = "*" * 200_000            # 200 KB

for n in range(1, 4):
    if only_address:
        store[f"mira-{n}"] = picture
        council[f"mira-{n}"] = f"store-7/mira-{n}"
    else:
        council[f"mira-{n}"] = picture

size = sum(len(name) + len(value)
           for name, value in council.items())
print(f"one seat holds {size:,} bytes")
print(f"copied around: {size * seats:,} bytes")`,
        'Put the picture into the store, and only its address into the council. Set `only_address` to `True`.',
        'only_address = False  ~> only_address = True ',
        'one seat holds 60 bytes',
      ),
      'The council still knows everything it has to know. It just doesn’t carry it around anymore.',
    ),
  ],
  2053: [
    hands(
      'Four accidents in one night',
      'Two programs want to steer the mirror, and the night has four accidents. Change the lock, the council and the rule, and read what happens.',
      sim(
        'pointing',
        {},
        '*No* wrong turn of the mirror, at most *60 seconds* of standstill, and at most *4* changes of program.',
        'wrong<=0 idle<=60 swaps<=4',
      ),
      'The number brought the safety, and the length of the lock only decides how comfortable it is. Never the other way around.',
    ),
    hands(
      'If you’re not sure, stop',
      'Ana steers the mirror. After 150 ms, the line between Ana and the council is cut, but the one to the mirror still works. Ben takes over, as planned.',
      cluster(
        `stop_when_unsure = False             # try True

class Program(Node):
    def ask(self):
        self.asked = self.clock()
        self.send("Council", "want")
        self.after(60, "ask")

    def on_yours(self, sender):
        self.until = self.asked + 150    # not from now on!

    def steer(self):
        sure = self.clock() < self.until
        if self.until and (sure or not stop_when_unsure):
            self.send("Mirror", "look_at", self.star)
        self.after(40, "steer")`,
        'Stop as soon as the lease may be over. Set `stop_when_unsure` to `True`.',
        'stop_when_unsure = False  ~> stop_when_unsure = True ',
        '/the mirror turned 2 times/',
        `class Council(Node):
    def start(self):
        self.holder, self.until = None, 0
    def on_want(self, sender):
        if sender == "Ana" and self.clock() > 150:
            return                       # the line is cut
        if self.holder in (None, sender) or self.clock() > self.until:
            self.holder, self.until = sender, self.clock() + 170
            self.send(sender, "yours")
class Mirror(Node):
    def start(self):
        self.star, self.turned = None, 0
    def on_look_at(self, sender, star):
        if star != self.star:
            self.star, self.turned = star, self.turned + 1
def begin(self):
    self.until, self.star = 0, {"Ana": "Mira", "Ben": "Vega"}[self.name]
def scene():
    Program.start = begin
    machines(Program, "Ana Ben")
    machines(Council, "Council")
    machines(Mirror, "Mirror")
    delay(10)
    at(0, "Ana", "ask")
    at(5, "Ana", "steer")
    at(12, "Ben", "ask")
    at(25, "Ben", "steer")
    watch("star turned holder")
    stop(560)
def end():
    return f"the mirror turned {node('Mirror').turned} times"`,
      ),
      'Once to Mira, once to Vega. Ana stopped a little before the council gave the mirror away, without being told. In a real system, the number would be there as well.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
