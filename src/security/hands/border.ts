import { hands, sim, type Page } from '../../read/model.ts'
import { c, html, python } from '../../run/model.ts'

export default {
  3122: [
    hands(
      'Nine letters in a box for eight',
      'The box for the name has eight places. Right behind it, the program remembers if somebody is staff. Type a name, and see where its letters go.',
      sim(
        'cyOverflow',
        {},
        'Become staff just by typing a *name*. Then switch on the protection.',
        'staff>=1',
      ),
      'Nothing in memory says “This is the end of the box.” Only the programmer knows that, and the program has to check it. Languages such as Python, Java and Rust check it each time.',
    ),
    hands(
      'A long name opens the safe',
      'Here’s the same thing in C. Nobody ever writes to `staff`. Look at what happens to it anyway, when the name has eleven letters.',
      c(
        `#include <stdio.h>
#include <string.h>

struct guest {
    char name[8];
    int staff;      // 0 means no
};

int main(void) {
    struct guest g = { "", 0 };
    char *typed = "Bartholomew";

    strcpy(g.name, typed);   // try: strncpy(g.name, typed, 7);

    printf("Name:  %s\\n", g.name);
    printf("Staff: %s\\n", g.staff ? "yes, open the safe" : "no");
}`,
        'Copy only as many letters as *fit*.',
        'strcpy(g.name, typed);   // try: strncpy(g.name, typed, 7); ~> strncpy(g.name, typed, 7);',
        'Staff: no',
      ),
      'Seven letters and not eight, because in C each text ends with a zero, and that needs a place, too. The name is cut off now, which isn’t nice. But it’s much better than an open safe.',
    ),
  ],
  3123: [
    hands(
      'The note with the way back',
      'A small program reads a name. Behind the box, there’s a note that says what comes next: G for goodbye, S for the safe, K for the kitchen.',
      sim('cyReturn', {}, 'Write over the note, and let the *secret letter* catch it.', 'caught>=1'),
      'The guard has a second life in everyday programs: compilers put such a secret number in front of the real note by themselves. It’s called a canary, after the birds that warned miners of bad air.',
    ),
    hands(
      'A canary in C',
      'The number in front of the note is new each time the program starts. Somebody who writes over the edge has to walk across it. But does anybody look?',
      c(
        `#include <stdio.h>
#include <string.h>

struct page { char name[8]; int canary; char next[8]; };

int main(void) {
    int secret = 48151623;   // new with each start
    struct page p = { "", secret, "goodbye" };

    strcpy(p.name, "AAAAAAAAAAAAsafe");   // far too long

    int alive = 1;   // try: p.canary == secret
    if (!alive) {
        printf("Somebody was here. I stop.\\n");
        return 1;
    }
    printf("Next: %s\\n", p.next);
}`,
        'Look at the *canary* before you trust the note.',
        'alive = 1;   // try: p.canary == secret ~> alive = p.canary == secret;',
        'Somebody was here. I stop.',
      ),
      'The program still has its mistake, and it still stops working. But a program that stops is an annoyance. One that goes wherever a stranger wants is a break-in.',
    ),
  ],
  3124: [
    hands(
      'Guess the address',
      'The attacker knows *what* they need, but not *where* it is tonight. Each wrong guess makes the program crash. Set how many places there are, and try it.',
      sim(
        'cyShuffle',
        {},
        'Use 4,096 places or more, and let somebody *stop* the attack.',
        'stopped>=1 bits>=12',
      ),
      'Shuffling doesn’t lock anything. It turns one quiet try into thousands of loud ones. That only helps if somebody hears them.',
    ),
    hands(
      'One address gives it all away',
      'Each night, the whole program moves to a new place. But its parts keep their distance from each other. An error message is a little too helpful.',
      python(
        `import random

start = random.randrange(1, 4096) * 4096   # new every night
greet = start + 300
safe = start + 940

def complain():
    return "Error in greet at " + str(greet)   # try: "Error in greet"

# Somebody has the same program at home, and knows the distance.
distance = 940 - 300
last = complain().split()[-1]
guess = int(last) + distance if last.isdigit() else 4711

print("The stranger reads:", complain())
print("Found the safe:", guess == safe)`,
        'Write an error message that gives *nothing* away.',
        '"Error in greet at " + str(greet)   # try: "Error in greet" ~> "Error in greet"',
        'Found the safe: False',
      ),
      'The stranger didn’t need the safe’s address. *Any* address was enough, and the rest was arithmetic. So real attacks often have two steps: first a small leak, and then the real thing.',
    ),
  ],
  3125: [
    hands(
      'Throw nonsense at a program',
      'Deep inside this program, there’s a crash behind four questions. First throw random signs at it, and then let the thrower remember what worked.',
      sim('cyFuzz', {}, 'Find the crash by *keeping* what leads somewhere new.', 'learned>=1'),
      'This is how real fuzzers work. They watch which lines of the program run, and keep each input that reaches a new one. Nobody has to tell them what a good input looks like.',
    ),
    hands(
      'A fuzzer in ten lines',
      'The function reads “12-15” and counts the nights. The fuzzer takes a good entry and spoils one sign, 500 times. What does the function do with that?',
      python(
        `import random, re

def nights(text):
    # try: if not re.match("^[0-9]+-[0-9]+$", text): return None
    first, last = text.split("-")
    return int(last) - int(first)

def spoil(text):
    at = random.randrange(len(text))
    return text[:at] + random.choice("059-x !") + text[at + 1:]

crashes = []
for _ in range(500):
    entry = spoil("12-15")
    try:
        nights(entry)
    except ValueError:
        crashes.append(entry)

print("Crashes:", len(crashes))
print("For example:", sorted(set(crashes))[:4])`,
        'Send everything away that doesn’t *look* like two numbers.',
        '# try: if not re.match("^[0-9]+-[0-9]+$", text): return None ~> if not re.match("^[0-9]+-[0-9]+$", text): return None',
        'Crashes: 0',
      ),
      'No crashes anymore. But is the function right? Print `nights("19-15")`, and you’ll get minus four nights. A fuzzer finds what falls over. What’s *wrong*, you have to tell it yourself.',
    ),
  ],
  3126: [
    hands(
      'It copies itself',
      '120 computers, and one of them is infected. Each infected computer knocks on two doors per hour. Set how many have the update, and watch the day.',
      sim(
        'cyWorm',
        {},
        'Only *80%* or fewer have the update. Get through the day with at most 12 infected.',
        'evening>=1 ill<=12 patched<=80',
      ),
      'You didn’t have to reach everybody. It’s enough if each infected computer infects *less than one* other. Updates and walls both help, and together they’re much stronger.',
    ),
    hands(
      'More or less than one',
      'Each infected computer tries three doors, and an hour later, somebody repairs it. The number in the middle decides everything.',
      python(
        `doors = 3
updated = 0.5   # try 0.7

each_infects = doors * (1 - updated)
print("Each one infects", round(each_infects, 2), "others")

infected = 10
for hour in range(1, 13):
    infected = infected * each_infects
    if hour % 3 == 0:
        print("hour", hour, "->", round(infected), "infected")

print("It dies out" if each_infects < 1 else "It explodes")`,
        'Give more computers the *update*, until each one infects less than one.',
        'updated = 0.5   # try 0.7 ~> updated = 0.7',
        'It dies out',
      ),
      'Between 66% and 67%, everything changes, and nobody notices anything at that moment. Doctors know the same number from flu and measles, and they call it R.',
    ),
  ],
  3127: [
    hands(
      'Rooms in a browser',
      'If something from a stranger is broken, it takes everything in its room with it. Six parts of a browser share one room. Move them.',
      sim(
        'cyRooms',
        {},
        'Get the damage down to 6 or less, with at most *three* rooms.',
        'damage<=6 rooms<=3',
      ),
      'This is how browsers have been built since about 2008. Each website gets a room of its own, and so do the parts that read pictures. What’s in there can break, but it can’t get out.',
    ),
    hands(
      'An ad in a room of its own',
      'The hotel’s page shows an ad. The ad comes from a stranger, and it brought a program along. The word `sandbox` decides what’s possible in there.',
      html(
        `<p>Breakfast is from 7 to 10.</p>

<!-- Each word after “sandbox” allows one thing. -->
<iframe sandbox="allow-scripts" srcdoc="
  <h3 style='color: teal'>Cheap boats!</h3>
  <script>
    parent.postMessage('I’m running, and I’m counting visitors', '*')
  </script>"></iframe>

<script>
  let heard = ''
  onmessage = (note) => { heard = note.data }

  const report = () => console.log('The ad says:', heard || 'nothing')
  setTimeout(report, 400)
</script>`,
        'The ad should be *seen*, but nothing in it should run.',
        'sandbox="allow-scripts" ~> sandbox=""',
        'The ad says: nothing',
      ),
      'Everything’s forbidden in a sandbox until you allow it, word by word. This isn’t a model: your browser does it, and the program that you’re editing runs in just such a room.',
    ),
  ],
  3128: [
    hands(
      'Three bad days',
      'A disk breaks. The cellar burns. And then the worst one: somebody’s been inside for twelve days, has all the keys, and locks every file. Prepare for all three.',
      sim('cySafe', {}, 'Lose two weeks of work at most, *whatever* happens.', 'worst<=14'),
      'Copies, two kinds of places, one of them far away and unplugged. Many people call it the 3-2-1 rule: three copies, two kinds of storage, one somewhere else.',
    ),
    hands(
      'Which copy is still good?',
      'The hotel has a copy of every night. The newest one is there, it has the right size, and the program says “Done!” But has anybody opened it?',
      python(
        `copies = {
    "Thursday": "GUESTS Ana 12, Ben 7, Hedda 3",
    "Friday":   "GUESTS Ana 12, Ben 7, Yara 9",
    "Saturday": "x8#kQ!0vZ~pp2&mN4%rT7_aLw9^e",   # locked
    "Sunday":   "Lw9^eT7_a2&mN4%r0vZ~ppx8#kQ!",
}

def can_be_read(text):
    return text.startswith("GUESTS")

good = list(copies)   # try: [d for d in copies if can_be_read(copies[d])]
best = sorted(good, key=list(copies).index)[-1]

print("Taking the copy from", best)
print("Contents:", copies[best])`,
        'Only look at copies that *can be read*.',
        'list(copies)   # try: [d for d in copies if can_be_read(copies[d])] ~> [d for d in copies if can_be_read(copies[d])]',
        'Taking the copy from Friday',
      ),
      'The copies were made faithfully each night, also of the locked files. So open one every month, on a different computer, and stop the time. A backup nobody has ever read is only a hope.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
