import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1361: [
    hands(
      'Repair a transfer',
      'Twelve pieces have to get across, and each row is one journey there and back. Tap the numbers to decide which ones get lost. Then compare the three ways.',
      sim(
        'repeat',
        {},
        'With at least two losses, finish in 3 rounds and send nothing twice for no reason.',
        'rounds<=3 extra<=2 lost>=2',
      ),
      'Going back is just as quick here, but it sends whole rows again. On a slow line, that hurts.',
    ),
    hands(
      'Write a receipt',
      'The receiver has a pile of pieces with holes in it. The program works out what it says to the sender.',
      python(
        `arrived = [1, 2, 4, 5, 6, 9]  # try adding 3
last_piece = 9

# Everything up to here is complete.
complete = 0
while complete + 1 in arrived:
    complete += 1

loose = [n for n in arrived if n > complete]
missing = [n for n in range(1, last_piece + 1) if n not in arrived]

print("I have everything up to", complete)
print("and also", loose)
print("please send again:", missing)`,
        'Let piece 3 arrive, too.',
        'arrived = [1, 2, 4, 5, 6, 9] ~> arrived = [1, 2, 3, 4, 5, 6, 9]',
        'I have everything up to 6',
      ),
      'One small piece moved the receipt from 2 to 6. That’s why filling the first gap matters most.',
    ),
  ],
  1362: [
    hands(
      'Set the right limit',
      'Each dot is an answer, and the yellow line is the sender’s limit. Dots above it cause a useless repeat. Move the limit, then let the sender learn.',
      sim(
        'rto',
        {},
        'No more than 2 false alarms, and less than 120 ms of idle waiting after a loss.',
        'early<=2 idle<=120',
      ),
      'Look at how the line jumps when the way gets longer. One false alarm, and it has learned.',
    ),
    hands(
      'Calculate patience',
      'These few lines run in every phone and every server. They keep an average and a wobble, and make a limit out of both.',
      python(
        `answers = [100, 102, 99, 101, 100, 98]  # milliseconds
# Shaky line: [100, 160, 60, 150, 70, 120]

average = answers[0]
wobble = average / 2
for time in answers[1:]:
    # A quarter of the new wobble, an eighth of the new time
    wobble = 0.75 * wobble + 0.25 * abs(average - time)
    average = 0.875 * average + 0.125 * time
    limit = average + 4 * wobble
    print(f"answer {time:3} ms, limit {limit:3.0f} ms")

print("a loss is noticed after", round(limit), "ms")`,
        'Use the shaky line from the comment.',
        'answers = [100, 102, 99, 101, 100, 98] ~> answers = [100, 160, 60, 150, 70, 120]',
        'a loss is noticed after 264 ms',
      ),
      'Both lines have the same average. The shaky one gets much more patience, and it needs it.',
    ),
  ],
  1363: [
    hands(
      'Fill the desk',
      'The sender can send four pieces per step, but the program only reads one. Let it run and watch the desk. Then let the sender listen.',
      sim(
        'brim',
        {},
        'Stop the sender completely at least once, and still get all 40 pieces read.',
        'stops>=1 read>=40 lost=0',
      ),
      'The desk never got bigger. The sender only had to know how big it is.',
    ),
    hands(
      'A sender that listens',
      'Every round, the receiver reports its free space, and the program reads a little. The sender should never send more than there’s room for.',
      python(
        `import random
random.seed(3)
desk_size = 10
listen = False  # try True

on_desk = lost = pauses = 0
for step in range(12):
    room = desk_size - on_desk
    sending = min(4, room) if listen else 4
    if sending == 0:
        pauses += 1
    # What doesn't fit falls off the desk.
    lost += max(0, sending - room)
    on_desk = min(desk_size, on_desk + sending)
    on_desk -= min(on_desk, random.choice([0, 1, 3]))
    print(f"sent {sending}, on the desk {on_desk}")

print("lost:", lost, "pauses:", pauses)`,
        'Set `listen` to `True`.',
        'listen = False ~> listen = True',
        'lost: 0',
      ),
      'With listening, the program reads just as much as before. It only gets rid of the waste.',
    ),
  ],
  1364: [
    hands(
      'Make them share',
      'Ana starts with 80, and Ben with 10. Both follow the same rule and know nothing about each other. The left picture shows how their shares move.',
      sim(
        'sawtooth',
        {},
        'Find rules that make the two share fairly and use at least 84% of the line.',
        'fair>=95 use>=84',
      ),
      'Keep more than half after a loss, and the line is used better. CUBIC, the most common driver, keeps 70%.',
    ),
    hands(
      'Follow the gap',
      'Two senders share a line that carries 100. The program prints what each has at every loss.',
      python(
        `ana, ben = 80, 10
after_loss = "take 30"  # try "cut in half"

for loss in range(1, 7):
    # Both add one packet per round until the line is full.
    while ana + ben <= 100:
        ana += 1
        ben += 1
    print(f"loss {loss}: Ana {ana:.0f}, Ben {ben:.0f}")

    if after_loss == "cut in half":
        ana, ben = ana / 2, ben / 2
    else:
        ana, ben = max(1, ana - 30), max(1, ben - 30)

gap = abs(ana - ben)
print("fair" if gap < 5 else "still unfair")`,
        'Change the rule to `"cut in half"`.',
        'after_loss = "take 30" ~> after_loss = "cut in half"',
        '\nfair',
      ),
      'One word in the rule, and the gap melts away by itself.',
    ),
  ],
  1365: [
    hands(
      'Change the driver',
      'All three send for a minute over the same line. It’s 100 ms long, and one packet in a thousand gets lost by accident. Compare them, then clean up the line.',
      sim(
        'cubic',
        { bad: 2 },
        'With losses and 100 ms or more, use over 90% of the line and keep the wait below 10 ms.',
        'use>=90 wait<=10 trip>=100 bad>=1',
      ),
      'Now set the losses to none. CUBIC does fine then, but look at the wait. It fills the buffer to the brim.',
    ),
    hands(
      'How long until it’s fast again?',
      'After a loss, Reno halves its speed and adds one packet per round. The program counts the time until it’s back.',
      python(
        `megabits = 1000
there_and_back = 0.2  # seconds, try 0.002

# How many packets fit into the pipe at once?
pipe = megabits * 1e6 * there_and_back / 12000

packets = pipe / 2  # one loss
seconds = 0
while packets < pipe:
    packets += 1  # one more per round
    seconds += there_and_back

print(f"the pipe holds {pipe:.0f} packets")
print(f"back at full speed after {seconds:.1f} seconds")
print("fine" if seconds < 5 else "that hurts")`,
        'Move the server next door, with `0.002` seconds.',
        'there_and_back = 0.2 ~> there_and_back = 0.002',
        '\nfine',
      ),
      'A hundred times shorter, and ten thousand times quicker to recover. The pipe is smaller, and each round is shorter.',
    ),
  ],
  1366: [
    hands(
      'Find the 40 milliseconds',
      'A program sends a small request and waits for the answer. Something takes far too long. Try the three switches one at a time.',
      sim(
        'nagle',
        {},
        'Get the answer within 12 ms, using a single packet, and leave Nagle on.',
        'time<=12 packets<=1 collect=1',
      ),
      'You could have switched Nagle off as well. Look at the person at the satellite: they’d pay for it.',
    ),
    hands(
      'Count the wrapping',
      'A program sends many small bits of text. Each packet costs 40 bytes of wrapping, no matter how little is in it.',
      python(
        `letters = "Hello, how are you today?"
collect = 1  # letters per packet, try 5

packets = 0
for start in range(0, len(letters), collect):
    piece = letters[start:start + collect]
    packets += 1
    if packets <= 3:
        print(f"packet {packets}: 40 bytes of wrapping + {piece!r}")

total = packets * 40 + len(letters)
print("packets:", packets)
print(f"{total} bytes for {len(letters)} letters")
useful = len(letters) / total
print(f"useful: {useful:.0%}")`,
        'Collect `5` letters per packet.',
        'collect = 1 ~> collect = 5',
        'packets: 5',
      ),
      'A full packet carries 1,460 bytes. There, the wrapping is under three percent.',
    ),
  ],
  1367: [
    hands(
      'Begin and end a connection',
      'Let Ana call, talk and hang up, and read the states below the two. Then start over, cut the cable and see who notices.',
      sim(
        'states',
        {},
        'Open a connection, and end it so that both sides forget each other.',
        'clean=1',
      ),
      'Try the ending with the cut cable, too. Without “still there?”, the server waits forever.',
    ),
    hands(
      'Read the list',
      'A server has 2,000 connections, and the site is stuck. The program counts the states and says what they mean.',
      python(
        `states = {"ESTAB": 84, "TIME-WAIT": 312, "CLOSE-WAIT": 1906}
program_hangs_up = False  # try True

if program_hangs_up:
    # A fixed program closes what others have closed.
    states["CLOSE-WAIT"] = 0

room = 2048
used = states["ESTAB"] + states["CLOSE-WAIT"]
for name, count in states.items():
    print(f"{name:11}{count:5} {'#' * (count // 60)}")

print(f"{used} of {room} places are taken")
if used > room * 0.9:
    print("new guests can't get in")
else:
    print("plenty of room")`,
        'Fix the program, with `program_hangs_up = True`.',
        'program_hangs_up = False ~> program_hangs_up = True',
        'plenty of room',
      ),
      'A restart would have helped, too, until tomorrow. The list told you where the bug is.',
    ),
  ],
  1368: [
    hands(
      'Free the ten gigabits',
      'The bars show what each part of the way allows. The red one is in charge at the moment. Raise it, and meet the next one.',
      sim(
        'longfat',
        {},
        'Get over 8 Gbit/s to Sydney, 150 ms away, with a single connection.',
        'speed>=8000 many<=1 trip>=150',
      ),
      'With 32 connections at once, the old driver would have managed it, too. Many programs do exactly that.',
    ),
    hands(
      'The napkin',
      'Before you order anything, four divisions tell you where a transfer is stuck.',
      python(
        `trip = 0.15  # seconds there and back
window_kilobytes = 64  # try 262144

allows = {
    "line": 10000,
    "disks": 500 * 8,
    "window": window_kilobytes * 1024 * 8 / trip / 1e6,
}
slowest = min(allows, key=allows.get)
for part, megabits in allows.items():
    mark = "<- here" if part == slowest else ""
    print(f"{part:7}{megabits:9.1f} Mbit/s {mark}")

hours = 5e12 * 8 / (allows[slowest] * 1e6) / 3600
print(f"5 terabytes take {hours:.1f} hours")`,
        'Open the window to `262144` kilobytes.',
        'window_kilobytes = 64 ~> window_kilobytes = 262144',
        '5 terabytes take 2.8 hours',
      ),
      'From four months to under three hours, without a new line. Now the disks are next.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
