import { hands, sim, type Page } from '../../read/model.ts'
import { cluster, js, python } from '../../run/model.ts'

export default {
  2094: [
    hands(
      'Twenty-one nights, many restarts',
      'Each box is a night. A red line is a restart, and a black dot means that the state was saved. Save more often or less often, and look at how long the errand takes.',
      sim(
        'manyrestarts',
        {},
        'With a restart every *4 days* or more often: finished within *24 nights*, and saved at most *12 times*.',
        'every<=4 done<=24 saves<=12',
      ),
      'Now set the saving to 5 nights. A small number too large, and the errand never arrives.',
    ),
    hands(
      'Night after night',
      'The machine in Palma takes one picture per night and is restarted twice. Where does it keep its pictures? `self.disk` survives a crash, everything else doesn’t.',
      cluster(
        `keep_on_disk = False                 # try True

class Watcher(Node):
    def start(self):                 # after every restart
        self.pictures = self.disk.get("pictures", 0)
        self.after(100, "night")

    def night(self):
        self.pictures += 1
        if keep_on_disk:
            self.disk["pictures"] = self.pictures
        if self.pictures == 7:
            print("all seven!")
            done.append(now())
        else:
            self.after(100, "night")`,
        'Save the number after each night. Set `keep_on_disk` to `True`.',
        'keep_on_disk = False                 # try True ~> keep_on_disk = True',
        'finished after night 9',
        `done = []
def scene():
    done.clear()
    machines(Watcher, "Palma")
    crash("Palma", at=350)
    restart("Palma", at=400)
    crash("Palma", at=680)
    restart("Palma", at=700)
    watch("pictures")
    stop(1200)
def end():
    return f"finished after night {done[0] / 100:.0f}" if done else "never finished"`,
      ),
      'Two nights went to the restarts themselves. But no picture was taken twice, and none was lost.',
    ),
  ],
  2095: [
    hands(
      'Turn off the power',
      'Go through the errand step by step, and let the power go out whenever you feel like it. Count how often a telescope is booked. Then switch on the diary.',
      sim(
        'stepdiary',
        {},
        'The errand is *finished*, in spite of at least *2 power cuts*, and the telescope was only booked *once*.',
        'done>=1 crashes>=2 booked<=1 letters<=1',
      ),
      'The new program always began at the top. The diary made sure that nobody noticed.',
    ),
    hands(
      'A tiny engine',
      'The function `errand` is an ordinary program. `step` is the engine: it does something only if there’s nothing about it in the diary. The power goes out twice.',
      python(
        `remember = False                 # try True

def errand(step):
    star = step("look up", lambda: "Mira")
    number = step("book", lambda: book(star))
    return step("file", lambda: f"{star}, booking {number}")

def run(dies_after):
    done = 0
    def step(name, action):
        nonlocal done
        if done == dies_after:
            raise RuntimeError("dark before: " + name)
        done += 1
        if done <= len(diary):
            return diary[done - 1]     # just read it
        result = action()
        if remember: diary.append(result)
        return result
    return errand(step)

try_it(run, dies_after=[2, 2, 99])`,
        'Let the engine write down every result. Set `remember` to `True`.',
        'remember = False                 # try True ~> remember = True',
        '/^bookings: 1$/',
        `diary, booked = [], []
def book(star):
    booked.append(star)
    return 76 + len(booked)
def try_it(run, dies_after):
    for n in dies_after:
        try:
            print("done:", run(n))
        except RuntimeError as problem:
            print(problem)
    print("bookings:", len(booked))`,
      ),
      'The program itself knows nothing about power cuts. That’s the point: whoever writes the next errand doesn’t have to think about it.',
    ),
  ],
  2096: [
    hands(
      'Find the ones that are due',
      'Yellow boxes are read each time somebody looks. The two with “now” are due. Choose a place for the alarms, and think about 22:00.',
      sim(
        'millionalarms',
        {},
        '*A million alarms*: at most *10 rows* read per second, at most *1 second* late, none lost at a restart, and never more than *1,000* in one second.',
        'count>=1000000 looked<=10 late<=1 lost<=0 peak<=1000',
      ),
      'With ten million alarms, you need fifteen minutes to keep the wave below 2,500. Try it.',
    ),
    hands(
      'Who wakes the sleeper?',
      'An alarm is set for 900 ms. At 300 ms, the machine restarts. If the alarm was only in memory, nobody will ever hear it.',
      cluster(
        `on_disk = False                      # try True

class Clock(Node):
    def start(self):
        self.disk.setdefault("alarms", [])
        self.after(100, "look")

    def set_alarm(self, when, who):
        if on_disk:
            self.disk["alarms"].append((when, who))
        else:
            self.after(when - now(), "ring", who)

    def look(self):                  # every 100 ms
        for alarm in list(self.disk["alarms"]):
            if alarm[0] <= now():
                self.disk["alarms"].remove(alarm)
                self.ring(alarm[1])
        self.after(100, "look")

    def ring(self, who):
        rang.append(who)`,
        'Put the alarms on the disk, and look at them regularly. Set `on_disk` to `True`.',
        'on_disk = False                      # try True ~> on_disk = True',
        'rang for: errand 31, errand 32',
        `rang = []
def scene():
    rang.clear()
    machines(Clock, "Clock")
    at(10, "Clock", "set_alarm", 900, "errand 31")
    at(20, "Clock", "set_alarm", 500, "errand 32")
    crash("Clock", at=300)
    restart("Clock", at=600)
    stop(1200)
def end():
    return "rang for: " + (", ".join(sorted(rang)) or "nobody")`,
      ),
      'Errand 32 was due while the machine was off. It was woken a little late, but it was woken.',
    ),
  ],
  2097: [
    hands(
      'Let every step fail once',
      'Decide which steps have a way back, and when the world is alerted. Then let the steps say no, one after the other, and look at what’s left behind.',
      sim(
        'stepfour',
        {},
        'Test all *4 failures*. No matter which step says no: *nothing* is left behind.',
        'tried>=4 worst<=0',
      ),
      'Three steps with a way back, and the one without it at the very end. That’s the whole recipe.',
    ),
    hands(
      'Back, until it works',
      'The Andes say no, so Palma has to be canceled. But Palma doesn’t answer the first two times. How stubborn does the way back have to be?',
      js(
        `const attempts = 1                 // try 5
let calls = 0
async function cancelPalma() {
  calls += 1
  if (calls < 3) throw Error("no answer")
  return "canceled"
}

let pause = 100                    // ms
let result = "Palma is still booked. Forever."
for (let i = 1; i <= attempts; i++) {
  try {
    result = await cancelPalma()
    break
  } catch (problem) {
    console.log(\`attempt \${i}: \${problem.message},\`,
      \`wait \${pause} ms\`)
    await new Promise(done => setTimeout(done, pause))
    pause *= 2                     // longer each time
  }
}
console.log(result)`,
        'Don’t give up after the first attempt. Set `attempts` to `5`.',
        'const attempts = 1                 // try 5 ~> const attempts = 5 ',
        '/^canceled$/',
      ),
      'On the way forward, you may give up. On the way back, you may not: somebody has to clean up in the end.',
    ),
  ],
  2098: [
    hands(
      'A hundred questions to Elin',
      'The curve shows how many of the questions have been answered. Set the time for the reminder and for the deputy. Kai knows less about stars than Elin, so ask sparingly.',
      sim(
        'humanreply',
        {},
        '95 of 100 answered within *24 hours*, *none* stuck, at most *1.6 messages* per question, and Kai decides at most *15* of them.',
        'slow<=24 stuck<=0 mails<=1.6 deputy<=15',
      ),
      'The reminder does most of the work. The deputy is there for the eight who would never have answered.',
    ),
    hands(
      'The first answer counts',
      'Elin doesn’t answer, so Kai is asked. Then both of them say something, almost at the same time. The errand must only listen to one of them.',
      cluster(
        `only_first = False                   # try True

class Errand(Node):
    def ask(self):
        self.decisions = []
        self.send("Elin", "question")
        self.after(400, "ask_deputy")

    def ask_deputy(self):
        if not self.decisions:
            self.send("Kai", "question")

    def on_answer(self, sender, text):
        if only_first and self.decisions:
            print(f"thanks, {sender}, already decided")
            return
        self.decisions.append(text)
        if text == "yes":
            self.send("Palma", "book")
        else:
            self.send("Palma", "cancel")`,
        'Accept only one answer to a question. Set `only_first` to `True`.',
        'only_first = False                   # try True ~> only_first = True',
        '/^Palma did: book$/',
        `class Person(Node):
    def on_question(self, sender):
        wait = {"Elin": 520, "Kai": 60}[self.name]
        self.after(wait, "send", "Errand", "answer", "no" if self.name == "Elin" else "yes")
class Dome(Node):
    def start(self):
        self.did = []
    def on_book(self, sender):
        self.did.append("book")
    def on_cancel(self, sender):
        self.did.append("cancel")
def scene():
    machines(Errand, "Errand")
    machines(Person, "Elin Kai")
    machines(Dome, "Palma")
    delay(20)
    at(0, "Errand", "ask")
    stop(800)
def end():
    return "Palma did: " + ", ".join(node("Palma").did)`,
      ),
      'Whether Kai or Elin should win is a question for people, not for the program. But there has to be exactly one winner.',
    ),
  ],
  2099: [
    hands(
      'Four thousand errands on the road',
      'Today you release a new recipe. The curves show how many errands are using which one. Choose who gets the new one, and when the old one may be deleted.',
      sim(
        'midway',
        {},
        '*No* errand breaks, *nobody* is turned away, and the old recipe is gone after at most *30 days*.',
        'broken<=0 refused<=0 days<=30',
      ),
      'After 21 days, thirty errands were still using the old recipe. Always ask the table, not the calendar.',
    ),
    hands(
      'One recipe for each',
      'Three errands are on the road when version 2 comes out. In the diary of each one, it says which version it began with. Is that taken seriously?',
      python(
        `recipes = {
    1: ["star", "book", "ask Elin"],
    2: ["star", "weather", "book", "ask Elin"],
}
newest = 2
keep_version = False             # try True

road = [{"no": 31, "began": 1, "diary": ["star", "book"]},
        {"no": 32, "began": 1, "diary": ["star"]},
        {"no": 40, "began": 2, "diary": []}]

for errand in road:
    v = errand["began"] if keep_version else newest
    diary, stuck = errand["diary"], ""
    for i, step in enumerate(recipes[v]):
        if i >= len(diary):
            diary.append(step)       # really do it
        elif diary[i] != step and not stuck:
            stuck = f"STUCK: {diary[i]} is not {step}"
    print(errand["no"], stuck or f"done with version {v}")`,
        'Let each errand finish with the version it began with. Set `keep_version` to `True`.',
        'keep_version = False             # try True ~> keep_version = True',
        '/^(?![^]*STUCK)[^]*done/',
      ),
      'Errand 32 would have managed either way, by luck. Errand 31 wouldn’t have.',
    ),
  ],
  2100: [
    hands(
      'Whose turn is it?',
      'Each box is a helper. Red ones work for Elin, green ones for somebody else. Move the minutes forward, and compare the three ways.',
      sim(
        'tenthousand',
        {},
        'The 99 others are done within *10 minutes*, everything is done within *100 minutes*, and no helper stands around.',
        'small<=10 all<=100 idle<=0',
      ),
      'Taking turns was free of charge. The limit of 20 percent wasn’t: it kept four fifths of the helpers from working.',
    ),
    hands(
      'The job that came back',
      'Helper 1 takes a job and dies. How does the line find out? Watch what happens to job 7 in each of the two ways.',
      cluster(
        `delete_when_taken = True             # try False

class Line(Node):
    def on_next(self, sender):
        if not self.jobs:
            return
        job = self.jobs.pop(0)
        self.send(sender, "job", job)
        if not delete_when_taken:
            self.hidden.append(job)
            self.after(300, "check", job)

    def check(self, job):
        if job in self.hidden:       # nobody said "done"
            print(f"job {job} is back")
            self.hidden.remove(job)
            self.jobs.append(job)

    def on_done(self, sender, job):
        self.done.append(job)
        if job in self.hidden:
            self.hidden.remove(job)`,
        'Hide a job when it’s taken, and only delete it when it’s done. Set `delete_when_taken` to `False`.',
        'delete_when_taken = True             # try False ~> delete_when_taken = False',
        'done: 7, 8, 9',
        `class Helper(Node):
    def start(self):
        self.after(20 if self.name == "Helper 1" else 40, "ask")
    def ask(self):
        self.send("Line", "next")
        self.after(150, "ask")
    def on_job(self, sender, job):
        self.after(80, "finish", job)
    def finish(self, job):
        self.send("Line", "done", job)
def scene():
    Line.start = lambda self: (setattr(self, "jobs", [7, 8, 9]), setattr(self, "hidden", []), setattr(self, "done", []))
    machines(Line, "Line")
    machines(Helper, ["Helper 1", "Helper 2"])
    delay(10)
    crash("Helper 1", at=80)
    watch("jobs hidden done")
    stop(1200)
def end():
    return "done: " + ", ".join(map(str, sorted(node("Line").done)))`,
      ),
      'If Helper 1 had only been slow, job 7 would have been done twice. That’s why jobs like this need a key.',
    ),
  ],
  2101: [
    hands(
      'Pack for nine days',
      'Choose what the errand takes along, and send it off. Then read its diary: there’s a power cut, a vacation, and clouds.',
      sim(
        'ninedays',
        {},
        'The *spectrum* is there. Nothing was booked twice, nothing’s left behind, and nobody else was *blocked*. Take at most *5 things*.',
        'done>=1 twice<=0 left<=0 blocked<=0 tools<=5',
      ),
      'You left out the lock and the machine of its own. Both sound safe, and neither of them would have helped.',
    ),
    hands(
      'From a flash to a spectrum',
      'The whole errand in small. The machine dies twice, and Palma receives some requests twice. Switch on one of the two aids, and then the other.',
      cluster(
        `diary = True
keys = False                         # try True

class Errand(Node):
    def start(self):                 # also after a crash
        self.step = self.disk.get("step", 0) if diary else 0
        self.go_on()

    def go_on(self):
        if self.step < 3:
            self.send("Palma", "do", self.step, f"31-{self.step}")

    def on_done(self, sender, step):
        self.step = step + 1
        self.disk["step"] = self.step
        self.go_on()

class Dome(Node):
    def on_do(self, sender, step, key):
        if not (keys and key in self.seen):
            self.seen.append(key)     # really do it
        self.after(60, "send", sender, "done", step)`,
        'Let Palma recognize a request it’s already had. Set `keys` to `True`.',
        'keys = False                         # try True ~> keys = True',
        '/^Palma did 3 things for 3 steps, finished$/',
        `def scene():
    Dome.start = lambda self: setattr(self, "seen", [])
    machines(Dome, "Palma")
    machines(Errand, "Errand")
    delay(20)
    crash("Errand", at=50)
    restart("Errand", at=150)
    crash("Errand", at=280)
    restart("Errand", at=350)
    watch("disk.step seen")
    stop(1500)
def end():
    did, e = len(node("Palma").seen), node("Errand")
    return f"Palma did {did} things for 3 steps, {'finished' if e.step == 3 else 'not finished'}"`,
      ),
      'The diary makes sure that nothing’s forgotten, and the key makes sure that nothing’s done twice. You always need the two of them together.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
