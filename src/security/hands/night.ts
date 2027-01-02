import { hands, sim, type Page } from '../../read/model.ts'
import { hall, python, shell } from '../../run/model.ts'

export default {
  3136: [
    hands(
      'What belongs in the night book?',
      'Somebody was at the safe last night. In the morning, the director has five questions. Choose what each line of the book holds.',
      sim('cyBook', {}, 'Answer all *five* questions.', 'good>=5'),
      'A good book says who, what, when, and if it worked. And it leaves out whatever would hurt if somebody else read it: passwords, codes, card numbers.',
    ),
    hands(
      'Ask the book with five short words',
      'The door lock has written a line for each try. Most are boring. Count who was turned away, and how often, with small tools that are on nearly every server.',
      shell(
        `# Each line: time, key, door, answer
head -3 doors.log
echo "..."

# Who was turned away, and how often?
grep "ok" doors.log | cut -d" " -f2 | sort | uniq -c | sort -rn`,
        'Look for the lines with *no* in them.',
        'grep "ok" ~> grep "no"',
        '/5 key-12/',
        `doors.log=22:10 key-07 lobby ok\\n22:41 key-31 bar ok\\n23:05 key-07 room-07 ok\\n01:12 key-31 room-31 no\\n01:12 key-31 room-31 ok\\n02:14 key-12 cellar no\\n02:14 key-12 office no\\n02:15 key-12 safe no\\n02:15 key-12 safe no\\n02:16 key-12 safe no\\n02:17 key-12 safe ok\\n06:30 key-40 kitchen ok`,
      ),
      'One wrong try happens to everybody. Five in three minutes, and then a right one, is a story. Look for the *pattern*, and not for the single line.',
    ),
  ],
  3137: [
    hands(
      'An alarm that’s right 99% of the time',
      'Out of 10,000 logins a day, about ten are thieves. Each dot is an alarm. Change how sure the alarm has to be, and see how many dots are red.',
      sim(
        'cyRate',
        {},
        'At least *half* of the alarms are real, and 85% of the thieves get noticed. Ten thieves at most.',
        'right>=50 caught>=85 thieves<=10',
      ),
      'Doctors have the same problem with rare diseases. If nearly everybody’s healthy, then even a very good test is mostly wrong when it says “sick.”',
    ),
    hands(
      'Count a day of alarms',
      'The program plays through 10,000 logins, one by one. Ten of them are thieves, and the alarm is right 99% of the time. How many alarms are worth getting up for?',
      python(
        `import random
random.seed(7)

def rings(is_thief):
    right = random.random() < 0.99
    return is_thief if right else not is_thief

def alarm(is_thief):
    return rings(is_thief)   # try: rings(is_thief) and rings(is_thief)

real = false_alarms = 0
for login in range(10000):
    is_thief = login < 10
    if alarm(is_thief):
        if is_thief:
            real += 1
        else:
            false_alarms += 1

print("Thieves noticed: ", real, "of 10")
print("For nothing:     ", false_alarms)
print("Worth getting up:", round(100 * real / (real + false_alarms)), "%")`,
        'Only ring if *two* independent signs agree.',
        'rings(is_thief)   # try: rings(is_thief) and rings(is_thief) ~> rings(is_thief) and rings(is_thief)',
        '/Worth getting up: [89]\\d %/',
      ),
      'Two signs help so much only if they’re *independent*. If both look at the same thing, they’re also wrong together, and you’ve gained nothing.',
    ),
  ],
  3138: [
    hands(
      'Three people, two weeks',
      'Three lines show how much three people take out of the files each night. In one of these nights, a thief was using somebody’s account. Find a rule that rings just once.',
      sim('cyNormal', {}, 'Notice the thief, *without* a single false alarm.', 'caught>=1 false<=0'),
      'What’s normal depends on the person. But be careful: such a system knows a lot about everybody. Who may look at these lines, and for how long are they kept?',
    ),
    hands(
      'One big night spoils the average',
      'The program learns what’s usual for Paloma and rings above three times that. But the thief’s big nights are in the data, too, and they pull the average up.',
      python(
        `nights = [42, 38, 45, 310, 36, 44, 290, 39, 43, 305, 41]   # megabytes

def average(numbers):
    return sum(numbers) / len(numbers)

def middle(numbers):
    return sorted(numbers)[len(numbers) // 2]

usual = average(nights)   # try: middle(nights)
limit = 3 * usual

print("Usual:", round(usual), "MB, so ring above", round(limit))
for night, size in enumerate(nights, 1):
    if size > limit:
        print("ALARM: night", night, "with", size, "MB")`,
        'Take the *middle* value instead of the average.',
        'average(nights)   # try: middle(nights) ~> middle(nights)',
        'ALARM: night 4 with 310 MB',
      ),
      'A thief with patience can teach the alarm that stealing is normal. The middle value, called the median, doesn’t care about a few wild nights. It takes half of them to move it.',
    ),
  ],
  3139: [
    hands(
      'Doors with nothing behind them',
      'A thief goes through the network and opens one door after the other, looking for the guest list. Add doors that nobody in the house needs, and choose what’s written on them.',
      sim(
        'cyBait',
        {},
        'Notice *80%* of the thieves, with at most four false doors.',
        'caught>=80 baits<=4',
      ),
      'Such a false door is called a honeypot. It has one big advantage over all other alarms: nobody has an honest reason to touch it. So there’s nearly nothing to sort out.',
    ),
    hands(
      'A guest who doesn’t exist',
      'The Marabou has a guest named Penelope Nobody. There’s no such person. Somebody has just read the whole guest list, one name after the other.',
      python(
        `guests = {"Ana": 12, "Ben": 7, "Hedda": 3, "Yara": 9}
bait = []   # try ["Penelope Nobody"]

for name in bait:
    guests[name] = 99

def look_up(who, name):
    if name in bait:
        print("ALARM:", who, "asked for", name)
    return guests[name]

look_up("Kaspar", "Ana")
look_up("Paloma", "Ben")

# Somebody with Kaspar's password takes everything.
stolen = [look_up("Kaspar", name) for name in sorted(guests)]
print("Records taken:", len(stolen))`,
        'Add a guest who *doesn’t exist*.',
        '[]   # try ["Penelope Nobody"] ~> ["Penelope Nobody"]',
        'ALARM: Kaspar asked for Penelope Nobody',
      ),
      'You can put such things everywhere: a false password in a file, a false address in a list of customers. If somebody uses it one day, you know that the list got out, and even which one.',
    ),
  ],
  3140: [
    hands(
      'From the kitchen to the guest list',
      'The thief comes in through the card reader, or through a mail to Hedda. Red shows how far they get. Close ways, but only those that nobody needs.',
      sim(
        'cyWalls',
        {},
        'From *neither* door does a thief reach the guest list or the copies. Everything that’s needed still works.',
        'open<=0 broken<=0',
      ),
      'You closed three ways, and nobody in the house will notice. Most networks have hundreds like these. They’re there because they’ve never bothered anybody.',
    ),
    hands(
      'The same password everywhere',
      'When Samir set up the computers, they all got the same password for repairs. The thief finds it on the first one. Count how far it goes.',
      python(
        `repair = {"kitchen": "kiwi", "bar": "kiwi", "office": "kiwi",
          "files": "kiwi", "guest list": "kiwi"}

own_passwords = False   # try True
if own_passwords:
    for number, name in enumerate(repair):
        repair[name] = "secret-" + str(number * 7919)

known, inside = set(), ["kitchen"]
for computer in inside:
    known.add(repair[computer])        # the thief finds it here
    for other in repair:
        if repair[other] in known and other not in inside:
            inside.append(other)

print("It began in the", inside[0])
print("And it went on:", ", ".join(inside[1:]) or "nowhere")`,
        'Give each computer a password of its *own*.',
        'False   # try True ~> True',
        'And it went on: nowhere',
      ),
      'The thief didn’t break anything after the first computer. The same key simply fit everywhere. There are free tools that give each machine its own password and change it every month.',
    ),
  ],
  3141: [
    hands(
      'Four diaries, two wrong clocks',
      'The doors, the safe, the camera and the Wi-Fi each kept their own diary. Two of the clocks are wrong. But in that night, the lights flickered once, and all four noted it.',
      sim('cyClocks', {}, 'Line up all *four* clocks.', 'off<=0'),
      'Nothing was wrong with the camera except its clock, and that was nearly enough to clear the wrong person. Let all your machines get their time from the same place.',
    ),
    hands(
      'A book with no missing page',
      'The thief was in the night book, too, and deleted a line. Each entry could hold the fingerprint of the one before it. Then a gap can’t be hidden.',
      hall(
        `book = []
for line in ["1:58 lights flicker", "2:14 office opens",
             "2:17 safe opens", "6:30 kitchen opens"]:
    before = fingerprint(str(book[-1])) if book else "start"
    book.append((line, before))

del book[2]        # the thief was here

check_chain = False   # try True
for i, (line, before) in enumerate(book):
    should_be = fingerprint(str(book[i - 1])) if i else "start"
    if check_chain and before != should_be:
        say("Book", "- Something’s missing before:", line)
    else:
        say("Book", line)`,
        'Check if each entry really *fits* the one before it.',
        'False   # try True ~> True',
        'Something’s missing before: 6:30 kitchen opens',
      ),
      'The thief could write the whole rest of the book anew, with new fingerprints. So send the latest one somewhere else each evening, for example to Hedda’s phone. Then that won’t work, either.',
    ),
  ],
  3142: [
    hands(
      'The first hour',
      'It’s 2:40 at night. Somebody’s copying the guest list right now. You have six things you could do, and each of them takes time. In which order?',
      sim(
        'cyHour',
        {},
        'The thief is out, the traces are *saved*, and at most 1.5 GB are gone.',
        'out>=1 proof>=1 lost<=1.5',
      ),
      'Most people want to restart the computer first. It feels like cleaning up. But it destroys what you need to know, and the thief is often back an hour later.',
    ),
    hands(
      'What wasn’t there on Friday?',
      'On Friday, Samir saved a list of all files in the booking program’s folder. Compare it with today’s. Files that begin with a dot don’t show up in a normal list.',
      shell(
        `cd booking
ls > ../today.txt     # try: ls -A
cd ..

# < was there on Friday, > is new today
if diff friday.txt today.txt; then
    echo "Nothing has changed."
fi`,
        'Look at the *hidden* files, too.',
        'ls > ../today.txt     # try: ls -A ~> ls -A > ../today.txt',
        '> .lights.sh',
        `booking/start.sh=start
booking/rooms.txt=rooms
booking/prices.txt=prices
friday.txt=prices.txt\\nrooms.txt\\nstart.sh
booking/.lights.sh=run me every night`,
      ),
      'You could only find this because somebody made a list *before* it happened. Names and sizes can be faked, so better tools keep a fingerprint of each file.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
