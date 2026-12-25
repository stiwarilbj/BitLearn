import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1353: [
    hands(
      'Stretch and squeeze a packet',
      'Time runs downward. A slanted edge is the distance, and the thick part is the packet being pushed out. Change the line and watch what shrinks.',
      sim(
        'delays',
        {},
        'Without moving any closer than 600 km, make distance over 90% of the time.',
        'far>=90 km>=600',
      ),
      'From here on, no money in the world makes this packet faster. Only a server nearby does.',
    ),
    hands(
      'Line or van?',
      'The program compares two ways of moving data: a fast line, and a van full of disks that needs seven hours.',
      python(
        `terabytes = 1  # try 500

line_gigabits = 10
van_hours = 7
loading_hours = 5  # copying onto disks and back

bits = terabytes * 8e12
line_hours = bits / (line_gigabits * 1e9) / 3600
total_van = van_hours + loading_hours

print(f"line: {line_hours:.1f} hours")
print(f"van:  {total_van:.1f} hours")
print("take the", "van" if total_van < line_hours else "line")

# The first byte is a different story.
print("first byte by line: 3 ms, by van:", total_van, "hours")`,
        'Move `500` terabytes.',
        'terabytes = 1 ~> terabytes = 500',
        'take the van',
      ),
      'Try to find the point where both take equally long. It’s around 54 terabytes.',
    ),
  ],
  1354: [
    hands(
      'Watch a line get out of hand',
      'At the top, you see the packets waiting right now. Below, there’s the curve that Erlang’s science predicts, with your load as a dot.',
      sim(
        'jam',
        {},
        'Find the highest load at which a packet waits for no more than 4 others.',
        'wait<=4 load>=78 steady=0',
      ),
      'From 80 to 95 percent, it’s only a small step on the slider. The wait is nearly five times as long.',
    ),
    hands(
      'Roll the dice for a router',
      'Packets arrive at random and take a random time to send. The program lets 20,000 of them through and measures the average wait.',
      python(
        `import math, random
random.seed(4)
load = 0.95  # try 0.8

def chance(average):
    return -math.log(1 - random.random()) * average

arrives = free = waited = 0
for packet in range(20000):
    # A random gap, then a random size
    arrives += chance(1 / load)
    start = max(arrives, free)
    waited += start - arrives
    free = start + chance(1)

average = waited / 20000
print(f"load {load:.0%}")
print(f"average wait: {average:.1f} packets")
print("fine" if average < 5 else "too long")`,
        'Lower the load to `0.8`.',
        'load = 0.95 ~> load = 0.8',
        'fine',
      ),
      'The formula says 4 and 19. Change the number in `random.seed` a few times, and you’ll see how much luck is in a full line.',
    ),
  ],
  1355: [
    hands(
      'Upload and call at the same time',
      'A video uploads, and the curve shows your ping. The dashed line is where calls get annoying. Try to find one buffer size that suits both lines.',
      sim(
        'bloat',
        {},
        'On both lines, keep the ping below 60 ms and at least 95% of the line in use.',
        'ping<=60 use>=95',
      ),
      'No single size did it. What worked was watching the time instead of the size.',
    ),
    hands(
      'How long is the waiting room?',
      'The same buffer means something else on each line. The program turns bytes into milliseconds.',
      python(
        `buffer_kilobytes = 1000  # try 60
lines = {"fiber": 1000, "cable upload": 40, "old DSL": 10}

for name, megabits in lines.items():
    bits = buffer_kilobytes * 8000
    wait = bits / (megabits * 1e6) * 1000  # milliseconds

    if wait > 150:
        result = "calls are hopeless"
    elif wait < 5:
        result = "too small to catch a rush"
    else:
        result = "ok"
    print(f"{name:13}{wait:6.1f} ms  {result}")`,
        'Make the buffer smaller, with `60` kilobytes.',
        'buffer_kilobytes = 1000 ~> buffer_kilobytes = 60',
        'old DSL        48.0 ms  ok',
      ),
      'What’s good for the slow line is too small for the fast one. That’s the reason why a fixed size can’t work.',
    ),
  ],
  1356: [
    hands(
      'Three flows, one line',
      'The small marks show when a packet arrived, and the dotted lines show how long it waited. The download claims to be important, too.',
      sim(
        'serve',
        {},
        'Get the call through within 3 ms, although the download lies.',
        'call<=3 cheat=1',
      ),
      'Switch the lie off and on again. With turns, it makes no difference, so lying isn’t worth it.',
    ),
    hands(
      'Take turns',
      'Two connections have packets waiting. The program sends them by one of two rules and counts how many milliseconds the call has to wait.',
      python(
        `rule = "first come"  # try "in turns"

# (who, milliseconds on the line), in order of arrival
waiting = [("download", 1.2)] * 12 + [("call", 0.2)]

clock = 0
last = None
while waiting:
    choice = waiting[0]
    if rule == "in turns":
        # Prefer somebody who wasn't just served.
        others = [p for p in waiting if p[0] != last]
        if others:
            choice = others[0]
    waiting.remove(choice)
    who, time = choice
    if who == "call":
        print(f"the call waited {clock:.1f} ms")
    clock += time
    last = who

print(f"all done after {clock:.1f} ms")`,
        'Change the rule to `"in turns"`.',
        'rule = "first come" ~> rule = "in turns"',
        'the call waited 1.2 ms',
      ),
      'The total time stays the same. Order doesn’t make a line faster, it only decides who feels it.',
    ),
  ],
  1357: [
    hands(
      'Fill the bucket',
      'Somebody sends a photo after one second. At the top, you see what they want, and below, what gets through. Then switch to somebody who never stops.',
      sim(
        'bucket',
        {},
        'The photo should pass within 0.2 seconds, but nobody gets more than 12 Mbit/s over ten seconds.',
        'photo<=0.2 broken=0 hog<=12',
      ),
      'The refill protects the line, and the bucket is kind to normal people. You need both numbers.',
    ),
    hands(
      'A bucket in ten lines',
      'Many websites limit their visitors this way. Someone clicks five times in the first second, and then once more later.',
      python(
        `refill = 1  # tokens per second
bucket = 2  # try 5

tokens = bucket
last = 0
turned_away = 0
for second in [0.1, 0.2, 0.3, 0.4, 0.5, 6.0]:
    # Add what has dripped in since the last click.
    tokens = min(bucket, tokens + (second - last) * refill)
    last = second
    if tokens >= 1:
        tokens -= 1
        print(f"{second}s  ok, {tokens:.1f} left")
    else:
        turned_away += 1
        print(f"{second}s  please wait")

print("turned away:", turned_away)`,
        'Make the `bucket` large enough for five quick clicks.',
        'bucket = 2 ~> bucket = 5',
        'turned away: 0',
      ),
      'The long-term limit is the same in both cases. Only the short rush is treated differently.',
    ),
  ],
  1358: [
    hands(
      'Twelve senders, one line',
      'The blue area is the line of waiting packets. At first, the senders only hear about it when it’s full. Change how and when they find out.',
      sim(
        'early',
        {},
        'Keep the average wait below 12 ms, with a full line and without losing anything.',
        'wait<=12 lost<=0.05 use>=98',
      ),
      'The earlier the hint, the shorter the line. And a mark costs nothing, while a loss costs a second journey.',
    ),
    hands(
      'Who gets the hint?',
      'The router picks a random packet from the line, not a random sender. The program does it 1,000 times.',
      python(
        `import random
random.seed(1)

# Packets that each sender has in the line
in_line = {"backup": 60, "video": 25, "chat": 1}
pick_by = "sender"  # try "packet"

packets = []
for sender, count in in_line.items():
    packets += [sender] * count

hints = {sender: 0 for sender in in_line}
for _ in range(1000):
    if pick_by == "packet":
        hints[random.choice(packets)] += 1
    else:
        hints[random.choice(list(in_line))] += 1

print("hints:", hints)
worst = max(hints, key=hints.get)
print("chat was slowed down", hints["chat"], "times")
print("fair" if hints["chat"] < 50 else "unfair to the chat")`,
        'Pick by `"packet"` instead.',
        'pick_by = "sender" ~> pick_by = "packet"',
        '\nfair',
      ),
      'Nobody had to count who sends how much. Chance finds the big senders by itself.',
    ),
  ],
  1359: [
    hands(
      'Rescue a phone call',
      'Every dot is a bit of speech. It’s said, arrives and is played. Red ones come too late. Hold everything back a little, but not so long that you interrupt each other.',
      sim(
        'smooth',
        {},
        'Lose at most 1% of the words, and be heard within 150 ms.',
        'late<=1 total<=150 shake>=20',
      ),
      'Now make the network shakier. At some point, no setting is good anymore, and somebody has to fix the network.',
    ),
    hands(
      'Let the phone decide',
      'The program holds back as long as the latest packets needed, plus a margin. It counts the words that come too late.',
      python(
        `# How late each packet came, in milliseconds
late = [5, 8, 4, 9, 6, 40, 45, 38, 50, 42, 8, 6, 5, 7]
margin = 0  # try 40

hold = 20
lost = 0
for packet in late:
    if packet > hold:
        lost += 1
    # Move a third of the way toward what was needed.
    hold += (packet + margin - hold) / 3
    print(f"late {packet:2} ms, holding back {hold:3.0f} ms")

print("words lost:", lost)`,
        'Add a `margin` of `40` ms.',
        'margin = 0 ~> margin = 40',
        'words lost: 0',
      ),
      'In the rough patch, the phone holds back more, and afterward, it lets go again.',
    ),
  ],
  1360: [
    hands(
      'Plan the day',
      'Each column shows ten minutes on the line, and red marks show a meeting that gets too little. Move the backup, limit it, or put it last.',
      sim(
        'rushhour',
        {},
        'Both meetings are clear, and the backup is done by 8 in the morning.',
        'clear>=99 late=0',
      ),
      'Neither the clock nor the limit could do it alone. The right order could, no matter when it starts.',
    ),
    hands(
      'Do the math first',
      'Before you change anything in the router, a few lines tell you whether the plan can work at all.',
      python(
        `backup_gigabytes = 350
limit = 50  # Mbit/s, try 90
start, must_be_done = 19, 32  # 32 is 8 in the morning

seconds = backup_gigabytes * 8000 / limit
done = start + seconds / 3600

print(f"needs {seconds / 3600:.1f} hours")
print(f"done at {done % 24:.1f} o'clock")
print("in time" if done <= must_be_done else "too late")

# 15 people talk to Tokyo at 23:00, with 3 Mbit/s each.
left = 100 - 15 * 3
print("Tokyo is", "fine" if limit <= left else "squeezed")`,
        'Raise the limit to `90`, so that the backup is done in time.',
        'limit = 50 ~> limit = 90',
        'in time',
      ),
      'Now it’s in time, and Tokyo is squeezed. No fixed number satisfies both, and that’s a result, too.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
