import { hands, sim, type Page } from '../../read/model.ts'
import { python, threads } from '../../run/model.ts'
import { everyone, together } from '../made.ts'

export default {
  1805: [
    hands(
      'You decide who’s next',
      'Two scripts with two moves each. Ivo and Mara stick to theirs, and you wave at whoever goes next. Every finished show gets a poster on the wall.',
      sim(
        'weave',
        {},
        'Collect all the shows that these two scripts can turn into. There are *six*.',
        'seen=6',
      ),
    ),
    hands(
      'Let two functions loose',
      'Now with real functions. `together` starts both at once, each with a thread of its own. The output comes from one run. Below it, you see all the others that could have happened.',
      threads(
        `def ivo():
    print("Fox: Boo!")
    # print("Fox: Ha!")

def mara():
    print("King: Hm?")
    print("King: Help!")

together(ivo, mara)`,
        'Give the fox its second line back: take away the `#` in front of it.',
        '# print("Fox: Ha!") ~> print("Fox: Ha!")',
        'Every order: 6',
        '@orders\n' + together,
      ),
      'One more line, and three possible shows turn into six. Within each show, the king still says “Hm?” before “Help!”.',
    ),
  ],
  1806: [
    hands(
      'Lose somebody',
      'Ivo and Mara each let in three visitors and write the number on the same wall. For every visitor, they read it, add one in their head, and write.',
      sim(
        'doorcount',
        {},
        'Six people are inside in the end. Can you get the wall to say *2*?',
        'inside=6 wall=2',
      ),
      'If you got stuck: Ivo reads first and then forgets to write for a long, long time.',
    ),
    hands(
      'The most famous line in this course',
      'This is the wall as a program. `visitors = visitors + 1` looks like one move, but it’s two: read the old number, then write the new one.',
      threads(
        `doors = 2                # open a third one
visitors = 0

def come_in():
    global visitors
    visitors = visitors + 1

at_every_door(come_in, doors)
print("Missing on the wall:", doors - visitors)`,
        'Open a third door, so that three visitors come in at once.',
        'doors = 2                # open a third one ~> doors = 3',
        'Missing on the wall: 0: 6 of 90',
        '@orders\n@quiet\n@good wall: 0\n' +
          together +
          'def at_every_door(job, doors):\n    together(*[job for door in range(doors)])\n',
      ),
      'With two doors, 2 of 6 orders are right. With three, it’s 6 of 90. The only good ones are those where nobody gets interrupted.',
    ),
  ],
  1807: [
    hands(
      'Count without counting',
      'Every box holds the number of ways to get there: to the right, Ivo has made a move, and going up, Mara has. The last box is the number of shows.',
      sim(
        'howshows',
        {},
        'Give both of them ten moves. Then get the number of shows down to *10* or fewer, without taking away a single move.',
        'ivo=10 mara=10 shows<=10',
      ),
    ),
    hands(
      'Two lines that count shows',
      'The last move of a show belongs to Ivo or to Mara. Take it away, and what’s left is a shorter show. That’s all this function knows.',
      python(
        `def shows(ivo, mara):
    if ivo == 0 or mara == 0:
        return 1
    return shows(ivo - 1, mara) + shows(ivo, mara - 1)

moves = 4            # try 10
number = shows(moves, moves)
print(moves, "moves each:", f"{number:,}", "shows")`,
        'Give each of them `10` moves.',
        'moves = 4            # try 10 ~> moves = 10',
        '10 moves each: 184,756 shows',
      ),
      'Ten moves aren’t much. A function with three lines of Python easily has that many.',
    ),
  ],
  1808: [
    hands(
      'Rehearse a thousand times',
      'Two doors get one visitor each, at some moment of the same second. It only goes wrong if one of them starts inside the other one’s gap between reading and writing.',
      sim(
        'luckystreak',
        {},
        'Make the gap so small that 1,000 rehearsals nearly always look perfect. What happens in a season with a million shows?',
        'calm>=90 storm>=99 season=1000000',
      ),
    ),
    hands(
      'Make the bug show itself',
      'The same two doors, a thousand times in a row, with somebody cutting in once in a while. Now give the bug more room: a tiny nap, right in the gap.',
      threads(
        `visitors = 0

def door():
    global visitors
    seen = visitors
    # time.sleep(0.001)
    visitors = seen + 1

together(door, door)
print("On the wall:", visitors)`,
        'Take away the `#`, so that everyone naps for a millisecond between reading and writing.',
        '# time.sleep(0.001) ~> time.sleep(0.001)',
        'On the wall: 1: 1,000 of 1,000',
        '@runs 1000\n@switch 0.004\n@quiet\n@good On the wall: 2\n' + together,
      ),
      'The nap didn’t create the bug. It opened the door for it. That’s a useful trick when you suspect one.',
    ),
  ],
  1809: [
    hands(
      'Find the gap',
      'Ivo looks at second 3. If the seat is free, Ivo sits down a little later. Slide Mara’s arrival around, and watch when it goes wrong.',
      sim(
        'gapfinder',
        {},
        'Get both of them onto the same seat. Then switch to one single move, and leave everything else as it is.',
        'crash=1 one=1 double=0',
      ),
    ),
    hands(
      'Ask first, or just take it?',
      'The coat hook by the stage door. `if` looks, `del` takes, and there’s a gap between them. `pop` does both at once and says what it got.',
      threads(
        `hooks = {"hook 7": "free"}

def hang_up(name):
    if "hook 7" in hooks:   # look
        del hooks["hook 7"]  # take
        print(name, "got it")
    else:
        print(name, "looks elsewhere")

everyone(hang_up, "Ivo", "Mara")`,
        'Look and take in one move: use `if hooks.pop("hook 7", None):`, and delete the line with `del`.',
        'if "hook 7" in hooks:   # look\\n        del hooks["hook 7"]  # take ~> if hooks.pop("hook 7", None):',
        'Every order: 6',
        '@orders\n@good looks elsewhere\n@quiet\n' + everyone,
      ),
      'The red ending was a crash: both had seen a free hook, and the second one grabbed into the air. With `pop`, exactly one of them gets it, in every order.',
    ),
  ],
  1810: [
    hands(
      'One for both, or one each?',
      'Ivo and Mara run the same function, with two visitors each. The switches decide which names they share. Below, every possible order has been tried.',
      sim(
        'whoshares',
        {},
        'Find the version that always counts 4 and has as few possible orders as you can get.',
        'right=100 orders<=2',
      ),
    ),
    hands(
      'One line too many',
      'Two people write name tags. The word `global` puts `text` on the big table, where both of them can reach it. Watch whose name ends up on whose tag.',
      threads(
        `def name_tag(name):
    global text   # is this a good idea?
    text = "Hello, " + name
    print(text)

everyone(name_tag, "Ada", "Ben")`,
        'Delete the line `global text`, so that everybody has a `text` of their own.',
        'global text   # is this a good idea?\\n    text ~> text',
        'Hello, Ada · Hello, Ben: 1 of 2',
        '@orders\n@quiet\n' + everyone,
      ),
      'Two endings are left, and both are fine: they only differ in who’s first. Without `global`, a name inside a function belongs to one call.',
    ),
  ],
  1811: [
    hands(
      'The map of all shows',
      'A circle is a situation: what’s on the stage, and how far everyone is. Lines are moves. At the bottom, you see how it can end.',
      sim(
        'allshows',
        {},
        'Tap a red ending and follow the way that leads there. Then hand out the crown, and look for red again.',
        'found=1 bad=0',
      ),
    ),
    hands(
      'Two lines in the wrong order',
      'Pim puts a letter on the table and raises a flag. Ivo reads the letter as soon as the flag is up. In some orders, Ivo stands there with an empty sheet.',
      threads(
        `letter = "nothing"
flag = "down"

def pim():                # flag first, then the letter?
    global letter, flag
    flag = "up"
    letter = "The show starts at eight"

def ivo():
    if flag == "up":
        print("Ivo reads:", letter)

together(pim, ivo)`,
        'Repair it without anything new: swap the two lines in the middle of `pim`.',
        'flag = "up"\\n    letter = "The show starts at eight" ~> letter = "The show starts at eight"\\n    flag = "up"',
        'no output: 2 of 3',
        '@orders\n@quiet\n' + together,
      ),
      'First the letter, then the flag. Whoever sees the flag can be sure about the letter. This little idea comes back in unit 7.',
    ),
  ],
} as Record<number, [Page, Page]>
