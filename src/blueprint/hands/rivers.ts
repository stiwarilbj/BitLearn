import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python, sql } from '../../run/model.ts'

export default {
  2070: [
    hands(
      'Cut the line, keep the numbers',
      'The bars are what you count, and the dashed outline is what really happened. Take away the line from the Andes for a while, and look at the peak.',
      sim(
        'twoclocks',
        {},
        'The Andes have no line for at least *8 minutes*, and still *no minute* is wrong.',
        'cut>=8 wrong<=0',
      ),
      'The real peak was at 22:05. Counted by arrival, everybody would have searched the sky at the wrong time.',
    ),
    hands(
      'Two answers from the same list',
      'Each flash carries the minute in which it happened, and the minute in which it arrived. The program counts them and draws a bar for each minute.',
      python(
        `flashes = [                # (happened, arrived)
    (0, 0), (0, 0), (1, 1), (1, 6), (2, 2), (2, 6),
    (2, 6), (3, 3), (3, 6), (4, 4), (4, 6), (5, 5),
    (5, 6), (5, 5), (6, 6),
]
clock = "arrived"          # try "happened"

count = {minute: 0 for minute in range(7)}
for happened, arrived in flashes:
    minute = arrived if clock == "arrived" else happened
    count[minute] += 1

for minute, n in count.items():
    print(f"22:0{minute}", "*" * n)
busiest = max(count, key=count.get)
print("busiest minute: 22:0" + str(busiest))`,
        'Count by the camera’s time. Set `clock` to `"happened"`.',
        'clock = "arrived"          # try "happened" ~> clock = "happened"',
        '22:06 *\n',
      ),
      'The list didn’t change, and neither did the code around it. Only one word did, and with it the whole story of the evening.',
    ),
  ],
  2071: [
    hands(
      'Catch the outburst in one piece',
      'The yellow dots are flashes of one star, and six of them belong to an outburst. The green bars are the fullest pieces. Try all three ways to cut.',
      sim(
        'buckets',
        {},
        'Get all *six* into one piece, with at most *12* pieces an hour, each no longer than *10 minutes*.',
        'most>=6 count<=12 size<=10',
      ),
      'There are two solutions: overlapping pieces, or cutting at a pause. Equal pieces only work if you’re lucky with the edges.',
    ),
    hands(
      'An alarm for six in ten',
      'The alarm goes off when a window has at least six flashes. The windows are ten minutes long. Change how often a new one begins.',
      js(
        `const flashes = [2, 9, 13, 26, 27, 29, 31, 32, 33, 44]
const size = 10
const step = 10                    // minutes. Try 5

let windows = 0, alarm = "all quiet"
for (let start = 0; start < 60; start += step) {
  windows++
  const inside = flashes.filter(
    t => t >= start && t < start + size)
  if (inside.length >= 6)
    alarm = \`alarm! \${inside.length} between \${start} \`
          + \`and \${start + size}\`
}
console.log(windows, "windows")
console.log(alarm)`,
        'Begin a new window every five minutes. Set `step` to `5`.',
        'const step = 10                    // minutes. Try 5 ~> const step = 5',
        'alarm! 6 between 25 and 35',
      ),
      'Twelve windows in place of six, and nothing slips through the cut anymore. Try 1 as well, and see whether it’s worth the extra work.',
    ),
  ],
  2072: [
    hands(
      'When do you close?',
      'A hundred flashes belong to this minute. Green ones are in the first number, yellow ones are added later, and red ones are lost.',
      sim(
        'closedoor',
        {},
        'Publish a first number within *15 seconds* that has at least *85 percent* of the flashes, and lose *none* in the end.',
        'wait<=15 first>=85 lost<=0',
      ),
      'Two questions, two sliders. “How quickly do I want to know?” and “for how long may it still change?” don’t have to have the same answer.',
    ),
    hands(
      'A slow lane holds up the clock',
      'The counter reads two lanes. It may only believe the *slower* one, because old flashes could still come from there. But what if a lane is completely silent?',
      python(
        `lanes = {"andes": [3, 9, 14, 21, 28, 35],
         "hilo":  [4, 8]}       # then fog, no flashes
skip_silent = False             # try True

for now in range(10, 41, 10):
    seen = {}
    for name, times in lanes.items():
        past = [t for t in times if t <= now]
        silent = now - past[-1] > 10
        if silent and skip_silent:
            continue
        seen[name] = past[-1]
    watermark = min(seen.values())
    done = watermark // 10 * 10
    print(f"after {now} s: closed up to {done} s", seen)`,
        'Leave out a lane that’s been silent for ten seconds. Set `skip_silent` to `True`.',
        'skip_silent = False             # try True ~> skip_silent = True',
        'after 40 s: closed up to 30 s',
      ),
      'One foggy mountain had stopped the whole system. If a window never closes, look for a lane with nothing in it.',
    ),
  ],
  2073: [
    hands(
      'Let the marker float',
      'Two rivers of numbers, and the sum should be 24 in the end. Press “Next moment” a few times, send the markers, go on until the photo’s taken, and then crash.',
      sim(
        'photofloat',
        {},
        'Take a photo, crash, and still end up with the *correct* sum. At most *6* numbers are read again.',
        'photos>=1 crashed>=1 wrong<=0 again<=6',
      ),
      'The toggle made the difference. Without it, numbers that came after the marker had slipped into the photo.',
    ),
    hands(
      'Two things in one photo',
      'The counter reads five flashes and crashes after the fourth. It saves its count every time, but the bookmark only now and then. Watch what happens after the restart.',
      cluster(
        `save_together = False                 # try True

class Counter(Node):
    def start(self):
        self.count = self.disk.get("count", 0)
        self.at = self.disk.get("bookmark", 0)
        self.after(20, "read")

    def read(self):
        if self.at == 5:
            return
        self.count += 1
        self.at += 1
        self.disk["count"] = self.count
        if save_together or self.at % 3 == 0:
            self.disk["bookmark"] = self.at
        self.after(40, "read")`,
        'Always save the count and the bookmark together. Set `save_together` to `True`.',
        'save_together = False  ~> save_together = True ',
        'counted 5 of 5 flashes',
        `def scene():
    machines(Counter, "Counter")
    crash("Counter", at=155)
    restart("Counter", at=220)
    watch("count at disk.bookmark")
    stop(700)
def end():
    return f"counted {node('Counter').count} of 5 flashes"`,
      ),
      'The count was newer than the bookmark, so one flash was counted twice. Together, it doesn’t even matter how old they are.',
    ),
  ],
  2074: [
    hands(
      'How often does it ring?',
      'The counter crashes after 24 seconds and goes back to its last photo. Look at the phone. Then try the two tricks, and move the photos closer together.',
      sim(
        'ringonce',
        {},
        '*No* flash rings twice, *no* alarm waits longer than *1 second*, and there’s only a photo every *10 seconds* or less often.',
        'twice<=0 wait<=1 every>=10',
      ),
      'With the number, the photos can be as rare as you like. The phone does the remembering.',
    ),
    hands(
      'The phone keeps a list',
      'The counter sends an alarm, crashes, and sends it once more after the restart. Kai’s phone should only ring for something new.',
      cluster(
        `remember = False                    # try True

class Phone(Node):
    def on_alarm(self, sender, number):
        if remember and number in self.known:
            return                    # I know that one
        self.known.add(number)
        self.rings += 1
        print("RING", number)

class Counter(Node):
    def start(self):
        self.at = self.disk.get("photo", 0)
        self.after(30, "read")

    def read(self):
        for star in ["mira", "vega", "algol"][self.at:]:
            self.send("Phone", "alarm", star + "-2214")
        self.after(100, "photo")`,
        'Let the phone remember the numbers. Set `remember` to `True`.',
        'remember = False  ~> remember = True ',
        'the phone rang 3 times for 3 flashes',
        `def photo(self):
    self.disk["photo"] = 3
def scene():
    Counter.photo = photo
    Phone.start = lambda self: (setattr(self, "rings", 0), setattr(self, "known", set()))
    machines(Counter, "Counter")
    machines(Phone, "Phone")
    crash("Counter", at=60)
    restart("Counter", at=120)
    watch("rings")
    stop(500)
def end():
    return f"the phone rang {node('Phone').rings} times for 3 flashes"`,
      ),
      'What if the number contained the time of sending? Then each repetition would look like something new, and the list would be useless.',
    ),
  ],
  2075: [
    hands(
      'Ten times too much',
      'From 22:40 to 22:50, ten times as many flashes arrive. The line shows how long each one waits. Choose what helps.',
      sim(
        'tenfold',
        {},
        '*Nothing* crashes, and no flash waits longer than *60 seconds*.',
        'crashed<=0 worst<=60',
      ),
      'It took all three. The log saved the system, leaving out saved the first minutes, and the helpers saved the rest.',
    ),
    hands(
      'Fetch, don’t push',
      'The camera makes a flash every 20 ms, and the finder needs 50 ms for each. It has room for three. At first, the camera pushes everything right at it.',
      cluster(
        `fetch = False                        # try True

class Finder(Node):
    def begin(self):
        if fetch:
            self.send("Log", "next")

    def on_flash(self, sender, number):
        if len(self.desk) >= 3:
            self.lost += 1            # no room anymore
            return
        self.desk.append(number)
        if len(self.desk) == 1:
            self.after(50, "done")

    def done(self):
        self.desk.pop(0)
        self.found += 1
        if self.desk:
            self.after(50, "done")
        elif fetch:
            self.send("Log", "next")  # ready for more`,
        'Let the finder fetch the next flash itself. Set `fetch` to `True`.',
        'fetch = False  ~> fetch = True ',
        'found 12 of 12, lost 0',
        `class Camera(Node):
    pass
class Log(Node):
    def start(self):
        self.pile, self.asked = [], False
    def on_flash(self, sender, number):
        if not fetch:
            self.send("Finder", "flash", number)
        else:
            self.pile.append(number)
            self.give()
    def on_next(self, sender):
        self.asked = True
        self.give()
    def give(self):
        if self.asked and self.pile:
            self.asked = False
            self.send("Finder", "flash", self.pile.pop(0))
def scene():
    Finder.start = lambda self: (setattr(self, "desk", []), setattr(self, "lost", 0), setattr(self, "found", 0))
    machines(Camera, "Camera")
    machines(Log, "Log")
    machines(Finder, "Finder")
    delay(5)
    at(0, "Finder", "begin")
    for i in range(12):
        at(10 + 20 * i, "Camera", "send", "Log", "flash", i + 1)
    watch("pile lost found")
    stop(1500)
def end():
    f = node("Finder")
    return f"found {f.found} of 12, lost {f.lost}"`,
      ),
      'The finder is just as slow as before. But now the pile lies in the log, which has room, and not on its little desk.',
    ),
  ],
  2076: [
    hands(
      'Let one wait for the other',
      'Yellow flashes on top, blue weather reports below. Green lines are right, red ones connect a flash to the wrong minute. Switch off the simple way, and give both sides some patience.',
      sim(
        'tworivers',
        {},
        'At least *98 percent* of the flashes get the *right* weather, with at most *100 MB* of memory.',
        'right>=98 memory<=100',
      ),
      'The flashes need the most memory, because there are 278 of them a second. Keeping the weather longer costs nearly nothing.',
    ),
    hands(
      'The weather of that minute',
      'In SQL, it’s the same trap. The first version takes the newest report that there is. It should be the last one *before* the flash.',
      sql(
        `CREATE TABLE weather (minute INT, sky TEXT);
INSERT INTO weather VALUES
  (0, 'clear'), (5, 'cloudy'), (10, 'clear');

CREATE TABLE flashes (star TEXT, minute INT);
INSERT INTO flashes VALUES
  ('Mira', 3), ('Vega', 7), ('Algol', 12);

SELECT f.star, f.minute, w.sky
FROM flashes f JOIN weather w
ON w.minute = (
  SELECT max(minute) FROM weather
  -- WHERE minute <= f.minute
)
ORDER BY f.minute;`,
        'Only look at reports that aren’t younger than the flash. Remove the `--` in front of `WHERE`.',
        '  -- WHERE minute <= f.minute ~>   WHERE minute <= f.minute',
        '/Vega.*7.*cloudy/',
      ),
      'Vega was a cloud, after all. This kind of join has a name: “as of”, the way things were at that time.',
    ),
  ],
  2077: [
    hands(
      'From the camera to the phone',
      'The dotted line is at 60 seconds. The upper bar is a normal flash, the lower one is the slowest of a hundred. Rebuild the way.',
      sim(
        'sixtyseconds',
        {},
        'Even the slowest one of 100 arrives within *60 seconds*, and at most *5 percent* are false alarms.',
        'slow<=60 wrong<=5',
      ),
      'You could collect flashes for ten seconds and still be in time. A little reserve is worth more than a perfect zero.',
    ),
    hands(
      'Is anybody there?',
      'The alarm goes to Kai’s phone, but the train is in a tunnel. The first message disappears. Who notices?',
      cluster(
        `ask_again = False                   # try True

class Alarm(Node):
    def ring(self, who, tries=1):
        if self.answered:
            return
        self.send(who, "flash", "mira-2214")
        if ask_again:
            nobody = tries == 2        # then somebody else
            self.after(300, "ring",
                       "Elin" if nobody else who, tries + 1)

    def on_seen(self, sender, number):
        self.answered, self.when = sender, now()

class Phone(Node):
    def on_flash(self, sender, number):
        if number not in self.known:
            self.known.append(number)
            print("RING")
            self.after(100, "send", sender, "seen", number)`,
        'Ring again if nobody answers, and try another astronomer after two attempts. Set `ask_again` to `True`.',
        'ask_again = False  ~> ask_again = True ',
        'Elin saw it after 740 ms',
        `def scene():
    Alarm.start = lambda self: setattr(self, "answered", None)
    Phone.start = lambda self: setattr(self, "known", [])
    machines(Alarm, "Alarm")
    machines(Phone, "Kai Elin")
    split("Kai", at=0)
    at(0, "Alarm", "ring", "Kai")
    watch("answered")
    stop(1500)
def end():
    a = node("Alarm")
    if not a.answered:
        return "nobody saw the flash"
    return f"{a.answered} saw it after {a.when:.0f} ms"`,
      ),
      '“Sent” is not “seen”. The last step of an alarm is a person who presses a button, and until then, the system keeps looking for one.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
