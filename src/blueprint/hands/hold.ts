import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2118: [
    hands(
      'Four people, one telescope',
      'They all want ten o’clock. Choose how they book, and the checker goes through every order there is. The bars show how many situations there are after each step.',
      sim(
        'everystate',
        {},
        'With *3 people* or more, one of whom may *lose the connection*, both promises hold.',
        'people>=3 crash>=1 broken<=0',
      ),
      'There are two ways to get there. Now go back to the key that runs out, and read the seven steps slowly. They really happen.',
    ),
    hands(
      'Every order on real servers',
      'Pilar and Elin ask the calendar at the same time. This program isn’t run at random: the servers go through every order in which the messages can arrive.',
      cluster(
        `in_one_step = False                  # try True

class Calendar(Node):
    def start(self):
        self.booked = []

    def on_is_free(self, sender):
        self.send(sender, "free", not self.booked)

    def on_book(self, sender):
        if in_one_step and self.booked:
            self.send(sender, "free", False)
        else:
            self.booked.append(sender)

class Person(Node):
    def start(self):
        self.send("Calendar", "is_free")

    def on_free(self, sender, free):
        if free:
            self.send("Calendar", "book")`,
        'Let the calendar look once more at the moment of booking. Set `in_one_step` to `True`.',
        'in_one_step = False                  # try True ~> in_one_step = True',
        '/^(?![^]*booked 2)[^]*booked 1/',
        `def scene():
    machines(Calendar, "Calendar")
    machines(Person, "Pilar Elin")
    delay(20)
    watch("booked")
    every_order(good="booked 1 time")
def end():
    return f"booked {len(node('Calendar').booked)} time(s)"`,
      ),
      'The question “is it free?” was only a courtesy. The promise has to be kept in the one place where the booking’s written down.',
    ),
  ],
  2119: [
    hands(
      'Play the bad nights',
      'Each dot is a night with twelve alerts. Red means that something was missing at the end, or stored twice. Below, you can read what happened in it.',
      sim(
        'thousandnights',
        {},
        'Play *1,000 nights* in which at least *2 percent* go wrong, and not a single one turns red.',
        'nights>=1000 trouble>=2 bad<=0',
      ),
      'Take away one of the three rules, and look at the first red night. Then play it again. It’s exactly the same one.',
    ),
    hands(
      'A gap of five milliseconds',
      'Palma says “thanks” and stores the alert 5 ms later. At some point during the night, it crashes. 300 nights are played, each with a different moment.',
      cluster(
        `save_first = False                   # try True

class Palma(Node):
    def on_alert(self, sender, number):
        if save_first:
            self.save(number)
            self.send(sender, "thanks", number)
        else:
            self.send(sender, "thanks", number)
            self.after(5, "save", number)

    def save(self, number):
        self.disk[number] = "stored"

class Andes(Node):
    def report(self, number):
        if number not in self.thanked:
            self.send("Palma", "alert", number)
            self.after(150, "report", number)

    def on_thanks(self, sender, number):
        self.thanked.append(number)`,
        'Store it, and only then say “thanks”. Set `save_first` to `True`.',
        'save_first = False                   # try True ~> save_first = True',
        '/4 of 4 stored\\D+300/',
        `def scene():
    Andes.start = lambda self: setattr(self, "thanked", [])
    machines(Andes, "Andes")
    machines(Palma, "Palma")
    delay(5, 30)
    lose(0.1)
    for n in range(1, 5):
        at(100 * n, "Andes", "report", n)
    moment = between(80, 460)
    crash("Palma", moment)
    restart("Palma", moment + 60)
    stop(3000)
    runs(300, good="4 of 4 stored")
def end():
    return f"{len(node('Palma').disk)} of 4 stored"`,
      ),
      'Only a few nights in 300, because the crash has to hit a gap of 5 ms. With your eyes, you’d never have found it. With a loop, it took a second.',
    ),
  ],
  2120: [
    hands(
      'Catch the database',
      'Two people write, and two people read. The yellow points show an order that explains everything, if there is one. Change what Kai and Thabo saw.',
      sim(
        'anystory',
        {},
        'Nobody sees the oldest value, *6.2*, anymore. And still, there’s *no story* that fits.',
        'fits<=0 old<=0',
      ),
      'Now move the end of Elin’s write to second 12. Suddenly, Thabo is allowed to see more. The rules only apply to what’s already finished.',
    ),
    hands(
      'Your own checker',
      'This is the heart of a tool like Jepsen, in a few lines. It gets the list of what everybody saw, and looks for an order that explains it.',
      python(
        `seen = [     # who, from, to, what they did, the value
    ("Pilar", 0, 3, "write", 9.1),
    ("Elin", 4, 8, "write", 9.4),
    ("Kai", 5, 7, "read", 9.4),
    ("Thabo", 9, 11, "read", 9.1),   # try 9.4
]

def story(left, value, told):
    if not left:
        return told
    for op in left:
        who, start, end, what, v = op
        if any(other[2] < start for other in left):
            continue             # somebody else was done before
        if what == "read" and v != value:
            continue             # it would have seen another value
        rest = [o for o in left if o != op]
        found = story(rest, v, told + [who])
        if found:
            return found

print(story(seen, 6.2, []) or "no story fits: caught!")`,
        'Let Thabo see Elin’s new value. Change `9.1` to `9.4` in the last line of the list.',
        '"read", 9.1),   # try 9.4 ~> "read", 9.4),',
        "['Pilar', 'Elin', 'Kai', 'Thabo']",
      ),
      'With a hundred requests, there are more orders than atoms, and real tools need clever tricks. But the question remains exactly the same.',
    ),
  ],
  2121: [
    hands(
      'The cellar’s empty',
      'At second 20, the cache is empty for a moment, and that’s all that happens. Get the system back on its feet without anybody having to wake up.',
      sim(
        'emptycellar',
        {},
        'With *3,000 questions* a second, everybody gets an answer again within *30 seconds*, without turning anyone away by hand.',
        'visitors>=3000 back<=30 away<=0',
      ),
      'Now without the door: how many do you have to turn away so that it gets up again? And why does it fall over again at 80 percent?',
    ),
    hands(
      'The oldest first, or the newest?',
      'After a hiccup, 60 questions are waiting. A question that’s waited for more than 5 seconds has given up, but it’s still in the line.',
      js(
        `const newestFirst = false          // try true
const patience = 5, perSecond = 10

let line = Array.from({ length: 60 }, () => 0)
let happy = 0, wasted = 0
for (let second = 1; second <= 20; second++) {
  for (let i = 0; i < 9; i++) line.push(second)
  for (let i = 0; i < perSecond && line.length; i++) {
    const asked = newestFirst ? line.pop() : line.shift()
    if (second - asked > patience) wasted += 1
    else happy += 1
  }
  if (second % 5 === 0)
    console.log("second", second, "helped", happy, "too late", wasted)
}
console.log(wasted < 20 ? "most got help" : "busy for nothing")`,
        'Help the ones who’ve just arrived first. Set `newestFirst` to `true`.',
        'const newestFirst = false          // try true ~> const newestFirst = true',
        'most got help',
      ),
      'In the first version, the machine worked at full speed for 20 seconds, mostly for people who’d left long ago. It feels unfair, but it helps more of them.',
    ),
  ],
  2122: [
    hands(
      'One goes dark',
      'You need 60 machines tonight. At minute 5, one place goes dark, and the order desk isn’t answering either. Decide what has to be there beforehand.',
      sim(
        'oneless',
        {},
        'Not a single flash is missed, even though the *order desk is down*. And you’re paying for at most *75 machines*.',
        'missing<=0 desk>=1 cost<=75',
      ),
      'With two places, the same calm costs 120 machines. Spreading things out is cheaper than doubling them.',
    ),
    hands(
      'When do you have to order?',
      'The flashes grow by 8 percent a month, and new machines need four months until they’re running. You want to stay below 70 percent, because of the dark place.',
      python(
        `order_at = 0.70                  # try 0.50
delivery = 4                     # months
growth = 1.08                    # per month
machines, load = 60, 27
ordered, worst = [], 0

for month in range(1, 25):
    load *= growth
    if month in ordered:
        machines = round(machines * 1.5)
    busy = load / machines
    worst = max(worst, busy)
    if busy > order_at and not any(m > month for m in ordered):
        ordered.append(month + delivery)
        print(f"month {month}: {busy:.0%} busy, order more")

print(f"at its worst: {worst:.0%} busy")
print("calm" if worst <= 0.75 else "too late")`,
        'Order earlier, because the delivery takes time. Set `order_at` to `0.50`.',
        'order_at = 0.70                  # try 0.50 ~> order_at = 0.50',
        '/^calm$/',
      ),
      'In four months, the load grows by a third. So the mark for ordering has to be a third lower than the one that hurts.',
    ),
  ],
  2123: [
    hands(
      'Five minutes',
      'Someone’s sitting in front of you who’s never heard of Night Watch. Tap what you want to say, in the order in which you’d say it.',
      sim(
        'fiveminutes',
        {},
        '*6 things* are understood, your listener didn’t get lost once, and you stayed within *300 seconds*.',
        'clear>=6 lost<=0 time<=300',
      ),
      'That’s about the first five minutes of any interview on this subject. The other forty belong to the questions.',
    ),
    hands(
      'Zoom out',
      'All the parts of Night Watch are in this program. It draws them down to a certain level. At level 3, everything’s in there, and nobody understands it.',
      js(
        `const level = 3                    // try 1
const watch = {
  Mountain: { Camera: ["driver", "clock"],
    Sifter: ["cutter", "scorer"], Outbox: ["disk", "sender"] },
  Log: { Leader: ["votes", "writer"],
    Copies: ["reader", "checker"] },
  Catalog: { Ranges: ["index", "files", "map"],
    Search: ["words", "sky"] },
  Alarm: { Rules: ["filter"], Sender: ["numbers", "retry"] },
}
let boxes = 0
function draw(part, depth) {
  if (depth > level) return
  const names = Array.isArray(part) ? part : Object.keys(part)
  for (const name of names) {
    boxes += 1
    console.log("   ".repeat(depth - 1) + "[" + name + "]")
    if (!Array.isArray(part)) draw(part[name], depth + 1)
  }
}
draw(watch, 1)
console.log(boxes, "boxes")`,
        'Begin with the continent. Set `level` to `1`, and then try `2`.',
        'const level = 3                    // try 1 ~> const level = 1',
        '/^4 boxes$/',
      ),
      'The same system, three drawings. For the beginning, choose the smallest one with which the story of one flash can still be told.',
    ),
  ],
  2124: [
    hands(
      'Open the domes',
      'You have fourteen weeks until the first night. Choose what you’ll build in. Then open the domes, and read what the night has brought.',
      sim(
        'firstlight',
        {},
        'After the night, *nothing* is lost, late, or given twice. And you needed at most *14 weeks* to prepare.',
        'hurt<=0 cost<=14',
      ),
      'Now take out one thing at a time, and open the domes again. Each of these weeks has its own hour in this night.',
    ),
    hands(
      'The last program',
      'Five flashes in one bad night: messages get lost or come twice, and at 200 ms, Palma goes dark for good. Every flash has to turn the telescope exactly once.',
      cluster(
        `send_again = False                   # try True
skip_known = False                   # try True
two_places = False                   # try True

class Mountain(Node):
    def found(self, flash):
        if flash in self.thanked:
            return
        for place in ["Palma", "Hilo"][:1 + two_places]:
            self.send(place, "flash", flash)
        if send_again:
            self.after(120, "found", flash)

class Place(Node):
    def on_flash(self, sender, flash):
        self.send("Telescope", "turn", flash)

class Telescope(Node):
    def on_turn(self, sender, flash):
        self.send("Mountain", "thanks", flash)
        if not (skip_known and flash in self.turned):
            self.turned.append(flash)`,
        'Switch on all three, one after the other. Set `send_again`, `skip_known` and `two_places` to `True`.',
        `send_again = False                   # try True ~> send_again = True
skip_known = False                   # try True ~> skip_known = True
two_places = False                   # try True ~> two_places = True`,
        '/each flash once\\D+200/',
        `def on_thanks(self, sender, flash):
    self.thanked.append(flash)
def scene():
    Mountain.on_thanks = on_thanks
    Mountain.start = lambda self: setattr(self, "thanked", [])
    Telescope.start = lambda self: setattr(self, "turned", [])
    machines(Mountain, "Mountain")
    machines(Place, "Palma Hilo")
    machines(Telescope, "Telescope")
    delay(5, 40)
    lose(0.15)
    twice(0.1)
    crash("Palma", 200)
    for n in range(1, 6):
        at(70 * n, "Mountain", "found", n)
    watch("turned")
    stop(4000)
    runs(200, good="each flash once")
def end():
    turned = sorted(node("Telescope").turned)
    missing = 5 - len(set(turned))
    if missing:
        return "flashes are missing"
    return "each flash once" if len(turned) == 5 else "turned twice"`,
      ),
      'Send again, skip what you know, and have a second place. Three small rules, and out of a bad night comes a calm one. That’s the whole craft.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
