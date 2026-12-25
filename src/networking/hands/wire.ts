import { hands, sim, type Page } from '../../read/model.ts'
import { python } from '../../run/model.ts'

export default {
  1321: [
    hands(
      'Shake the wire',
      'The word “Hi” travels as sixteen voltages. The dashed line decides what counts as a one. Send it a few times, then change the voltage and the line.',
      sim(
        'noise',
        {},
        'Keep the noise and get below one mistake in a million bits.',
        'safe>=6 noise>=0.6',
      ),
      'The line belongs in the middle. After that, each extra volt helps more than the one before.',
    ),
    hands(
      'From letters to volts and back',
      'The program does both jobs. It turns a word into voltages, adds noise, and reads the result with a line in the middle.',
      python(
        `import random
random.seed(7)

volts_for_one = 2  # try 5
noise = 0.9
word = "Hi"

bits = "".join(f"{ord(letter):08b}" for letter in word)
volts = [int(bit) * volts_for_one + random.gauss(0, noise)
         for bit in bits]

# Above the line counts as 1, below it as 0.
line = volts_for_one / 2
read = "".join("1" if v > line else "0" for v in volts)

print("sent", bits)
print("read", read)
print("wrong bits:", sum(a != b for a, b in zip(bits, read)))`,
        'Send a one with `5` volts, and all bits arrive.',
        'volts_for_one = 2 ~> volts_for_one = 5',
        'wrong bits: 0',
      ),
      'Raise the noise to `2`, and even 5 volts aren’t enough.',
    ),
  ],
  1322: [
    hands(
      'Let the clock run slow',
      'Each yellow dot is a moment at which the receiver looks. Its clock is 5% too slow, and the message has a long silence in the middle.',
      sim(
        'drift',
        {},
        'Read the long silence without a mistake, and spend no more than 25% extra.',
        'wrong=0 off>=5 extra<=25 quiet=1',
      ),
      'The better clock isn’t the only solution. A message that keeps moving forgives a bad one.',
    ),
    hands(
      'How long can it stay quiet?',
      'A receiver goes wrong as soon as its clock is half a bit off. The program works out how many bits that takes.',
      python(
        `clock_error = 0.05   # percent, try 0.005
speed = 1_000_000_000  # bits per second

drift_per_bit = clock_error / 100
quiet_bits = 0.5 / drift_per_bit
print("safe for", round(quiet_bits), "bits without a change")

# How long is that in time?
seconds = quiet_bits / speed
print("that is", round(seconds * 1_000_000, 3), "millionths of a second")`,
        'Use an ordinary quartz clock, which is off by `0.005` percent.',
        'clock_error = 0.05 ~> clock_error = 0.005',
        'safe for 10000 bits',
      ),
      'Even with a good clock, silence is only safe for a blink. So the sender has to cause a jump every now and then.',
    ),
  ],
  1323: [
    hands(
      'Walk away from the router',
      'Each dot is a received signal, and each square is a place that both sides agreed on. Red dots landed in the wrong square.',
      sim('stars', {}, 'At 20 meters or more, find the map that carries the most.', 'best=1 far>=20'),
      'The densest map that still works is the fastest one. A step further, and it collapses.',
    ),
    hands(
      'Shannon’s ceiling',
      'The formula is one line long. It says how much a channel can carry at best, whatever you build.',
      python(
        `from math import log2

width_mhz = 20       # try 160
signal_to_noise = 1000

bits_per_signal = log2(1 + signal_to_noise)
limit = width_mhz * bits_per_signal
print("at most", round(limit), "Mbit/s")

# Now make the signal twice as strong instead.
stronger = width_mhz * log2(1 + 2 * signal_to_noise)
print("twice the power adds", round(stronger - limit), "Mbit/s")`,
        'Use the widest channel of today’s Wi-Fi at home, `160` megahertz.',
        'width_mhz = 20 ~> width_mhz = 160',
        'at most 1595 Mbit/s',
      ),
      'Eight times the width gives eight times the speed. Twice the power is hardly worth the electricity.',
    ),
  ],
  1324: [
    hands(
      'Hide the mark',
      'Yellow bits are the marks at the beginning and the end. Pick the message that contains the mark itself, and see what the receiver makes of it.',
      sim(
        'framing',
        {},
        'Send a message with a mark inside, and have it arrive in one piece.',
        'inside>=1 pieces=1 same=1',
      ),
      'The receiver never knew that there was a problem. That’s how it should be.',
    ),
    hands(
      'Stuff it, unstuff it',
      'Two replacements are enough. The first one hides the mark, and the second one brings the message back.',
      python(
        `mark = "01111110"
message = "0110111111011001"
hide = False  # change to True

on_the_wire = message
if hide:
    # After five ones, a zero says: not the end yet.
    on_the_wire = message.replace("11111", "111110")

print("on the wire:", on_the_wire)
print("mark inside:", mark in on_the_wire)

arrived = on_the_wire.replace("111110", "11111")
print("same message:", arrived == message)`,
        'Set `hide` to `True`, and look for the mark again.',
        'hide = False ~> hide = True',
        'mark inside: False',
      ),
      'Try a message of twenty ones. It gets longer by a fifth, which is the worst case.',
    ),
  ],
  1325: [
    hands(
      'Damage a message',
      'These are the 32 bits of “PAY9”. Tap any of them to flip it, or swap two letters. Three watchmen compare what they see with what was sent.',
      sim(
        'crc',
        {},
        'Change the message so that the sum notices nothing and the CRC does.',
        'flips>=2 sum=0 crc=1',
      ),
      'A sum doesn’t care about the order. One bit up here and one bit down there are enough to fool it.',
    ),
    hands(
      'Three checks in a few lines',
      'Here are the same checks as a program. The last one goes through the message byte by byte and keeps a remainder.',
      python(
        `sent = "PAY 100 TO ANNA"
arrived = "PAY 001 TO ANNA"  # try "PAY 900 TO ANNA"

def total(text):
    return sum(text.encode()) % 256

def remainder(text):
    rest = 0
    for byte in text.encode():
        # Order matters: the old rest is shifted first.
        rest = (rest * 256 + byte) % 65521
    return rest

for name, check in [("sum", total), ("remainder", remainder)]:
    same = check(sent) == check(arrived)
    print(name, "sees nothing" if same else "finds the damage")`,
        'Let `PAY 900 TO ANNA` arrive instead.',
        'arrived = "PAY 001 TO ANNA" ~> arrived = "PAY 900 TO ANNA"',
        'sum finds the damage',
      ),
      'Moving a digit fools the sum, and replacing one doesn’t. The remainder catches both.',
    ),
  ],
  1326: [
    hands(
      'Three circles find the culprit',
      'White bits are the message, purple ones are helpers. Each circle wants an even number of ones. Tap a bit to break it.',
      sim(
        'hamming',
        {},
        'Now find the limit: break bits until the receiver repairs the wrong one.',
        'broken>=2 right=0',
      ),
      'With one mistake, it’s always right. With two, it’s confident and wrong.',
    ),
    hands(
      'The position of the mistake',
      'There’s a lovely shortcut. Number the bits from 1 and combine the positions of all ones with XOR. If the message is intact, the result is 0.',
      python(
        `# A valid block of 7 bits. Position 1 is on the left.
block = [0, 1, 1, 0, 0, 1, 1]
broken_position = 6  # try 3

block[broken_position - 1] ^= 1
print("arrived:", block)

pointer = 0
for position, bit in enumerate(block, start=1):
    if bit:
        pointer ^= position

# The result isn't just "wrong". It says where.
print("mistake at position", pointer)
block[pointer - 1] ^= 1
print("repaired:", block)`,
        'Break the bit at position `3` instead.',
        'broken_position = 6 ~> broken_position = 3',
        'mistake at position 3',
      ),
      'The sender chose its helper bits so that everything cancels out. One flip leaves exactly its own number behind.',
    ),
  ],
  1327: [
    hands(
      'Spend your decibels',
      'The curve shows how strong the signal is on its way. It has to end above the dashed line. Try copper first, then something better.',
      sim(
        'budget',
        {},
        'Bridge 80 kilometers without an amplifier and keep 3 dB to spare.',
        'km>=80 margin>=3 amps=0',
      ),
      'The two kinds of light differ only a little per kilometer. Over 80 of them, that decides everything.',
    ),
    hands(
      'Write the budget down',
      'A link budget is a sum. The program subtracts one item after the other and says what’s left at the end.',
      python(
        `kilometers = 40  # try 70
laser = 0          # dBm, one thousandth of a watt
receiver_needs = -24

losses = {
    "glass": kilometers * 0.35,
    "joints": (kilometers // 4) * 0.1,
    "two plugs": 1.0,
}
level = laser
for what, loss in losses.items():
    level -= loss
    print(f"after {what:10} {level:6.1f} dBm")

spare = level - receiver_needs
print("to spare:", round(spare, 1), "dB")
print("works" if spare >= 3 else "too risky")`,
        'Stretch the link to `70` kilometers.',
        'kilometers = 40 ~> kilometers = 70',
        'too risky',
      ),
      'Now change `0.35` to `0.2`, which is what the other color of light loses, and it works again.',
    ),
  ],
  1328: [
    hands(
      'Build it, then let it rain',
      'The yellow shape is the room that the beam needs. Choose a link, set up the masts, and pour rain on it.',
      sim(
        'valley',
        {},
        'Carry 200 Mbit/s through a cloudburst of 100 mm an hour, for $3,000 or less.',
        'rate>=200 rain>=100 cost<=3000',
      ),
      'The fastest radio is the first to give up. The slower one doesn’t even notice the storm.',
    ),
    hands(
      'How many bad hours a year?',
      'A cloudburst is rare. Is it worth paying for? The program adds up the hours in which each link would be down.',
      python(
        `# Hours per year with at least this much rain (mm per hour)
hours_with_rain = {5: 160, 25: 22, 50: 6, 100: 1}

breaks_at = {"60 GHz": 25, "5 GHz": 100}
link = "60 GHz"  # try "5 GHz"

down = hours_with_rain[breaks_at[link]]
year = 365 * 24
print(link, "is down for", down, "hours a year")
print("it works", round(100 * (1 - down / year), 2), "% of the time")

lesson_hours = down * 0.15
print("lessons that fail:", round(lesson_hours, 1))`,
        'Compare it with the `5 GHz` link.',
        'link = "60 GHz" ~> link = "5 GHz"',
        '5 GHz is down for 1 hours',
      ),
      'Now you can put a price on it. Is it worth a few hundred dollars to save three lessons a year? That’s for the farm to decide, not for the radio.',
    ),
  ],
} satisfies Record<number, [Page, Page]>
