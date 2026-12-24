import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  versus,
  cheat,
  chips,
  steps,
  balance,
  strip,
  columns,
  compare,
  lengths,
  tiles,
  story,
  lines,
  links,
  formula,
  machine,
  beats,
  mock,
  table,
  runs,
  cloud,
  code,
  ruler,
} from '../../read/model.ts'

export default {
  1233: lesson(
    [
      page(
        'Is a mouse better than a touchpad?',
        `Ask ten people, and you'll get ten opinions. Time them, and you'll get ten numbers that can't be compared, because one had large targets and another had small ones.

What we need is one number for the device, whatever the targets were. In 1954, Paul Fitts had the idea to borrow it from telephone engineers. Seen this way, pointing is like sending a message, and each movement carries a certain amount of information, measured in bits.`,
        lengths(
          'Mouse:4.5|Trackball:3|Touchpad:3|Joystick:2',
          'bits per second',
          'Typical values, rounded. Studies differ, though the order stays the same.',
        ),
      ),
      page(
        'How many bits is one tap?',
        `The farther away a target is and the smaller, the more bits it takes to hit it. Take a target that's 2 centimeters wide and move it away.`,
        dial(
          'Distance',
          '2|6|*14|30',
          (d) => {
            const bits = Math.log2(d / 2 + 1)
            return `At {} centimeters, it’s **${bits.toFixed(0)} ${bits === 1 ? 'bit' : 'bits'}**. A hand with 4 bits per second needs ${(bits / 4).toFixed(2)} seconds. ${d === 2 ? 'It’s right next to you.' : d === 30 ? 'Fifteen times as far as the first one, and only four times as hard.' : 'Doubling the distance adds less than one bit.'}`
          },
          (d) => ruler(`0:start|${d}:target|32:edge`, 'cm'),
        ),
      ),
    ],
    [
      page(
        'Fast and sloppy, slow and neat',
        `There's a catch. Someone in a hurry is faster and misses more often. Do they get a better number? Not if you measure it properly.

You look at where the taps really landed. If they're spread over a larger area than the target, that person was aiming at a bigger target than you gave them. So you calculate with the *effective* width. Now haste earns fewer bits per tap, care needs more time, and both arrive at nearly the same number. That number is the [[throughput]].`,
        compare(
          'In a hurry=0.45 seconds each, spread wide. 4.2 bits per second.',
          'Carefully=0.7 seconds each, close together. 4.3 bits per second.',
          cloud('5 5 1|2 7 0|8 3 0|3 3 0|7 7 0|8 6 0|2 4 0|5 9 0'),
          cloud('5 5 1|4.6 5.6 0|5.5 4.6 0|5.3 5.7 0|4.5 4.7 0|5.8 5.2 0|4.9 4.2 0|4.2 5.2 0'),
        ),
      ),
      page(
        'The standard test',
        `There's an ISO standard for this, and it looks like a children's game: tap a circle, then the one across from it. Follow one round.`,
        walk(
          'The ring=Targets stand in a circle, so the hand moves in every direction, not only left and right.|Across and back=Each tap goes to the opposite side. All distances are nearly the same.|Different sizes=Several rounds with large and small targets, near and far.|One number=The effective widths go in, bits per second come out, and devices can be compared.',
          (i) =>
            [
              cloud('5 9 0|8 8 0|9 5 0|8 2 0|5 1 0|2 2 0|1 5 0|2 8 0'),
              cloud('5 9 1|8 8 0|9 5 0|8 2 0|5 1 1|2 2 0|1 5 0|2 8 0', [[5, 9, 5, 1]]),
              cloud('5 7 1|6.5 6.4 0|7 5 0|6.5 3.6 0|5 3 1|3.5 3.6 0|3 5 0|3.5 6.4 0'),
              formula('b:bits per tap|÷|s:seconds per tap|=|t:bits per second'),
            ][i],
        ),
      ),
    ],
    [
      page(
        'What the number is good for',
        `Throughput lets you compare things that look nothing alike: a mouse, a finger, a head tracker, or a controller in virtual reality. Good mice land between 4 and 5 bits per second. If your new pointing gadget reaches 2, no amount of polish on the menus will save it.

Be suspicious of miracles, too. When a report claims 8 bits per second for a mouse, it probably calculated with the drawn targets instead of the taps.`,
        cheat(
          'Bits per second',
          'Mouse: 4 to 5|Touchpad: around 3|Joystick: around 2|Compare: Only with the same method|Count: Where people tapped, not where they should have',
        ),
      ),
    ],
  ),
  1234: lesson(
    [
      page(
        'The menu that keeps closing',
        `You open a menu, move to “Share”, and a second menu opens to the right. You head straight for the item you want. On the way, your pointer brushes against the row below, and the menu you were heading for is gone.

Pointing has a start and an end, and what happens in between doesn't matter. Here, it does. You have to stay inside a narrow row the whole time, like a car in a tunnel, and that takes far longer.`,
        mock(
          'card',
          'row Open\nrow *Share | :play:\nrow Print | :play:\nbox\nrow Mail\nrow Message\nrow Copy the link\nend',
        ),
      ),
      page(
        'Length divided by width',
        `Johnny Accot and Shumin Zhai found the law behind it in 1997. The time grows in step with the length of the tunnel divided by its width. There's no logarithm to help you here. Try it with a submenu that's 200 pixels away.`,
        dial(
          'Row height',
          '15|*25|40|60',
          (w) => {
            const s = 0.1 + (0.08 * 200) / w
            return `With rows of {} pixels, the way is ${(200 / w).toFixed(1)} times as long as it’s wide, and it takes about **${s.toFixed(1)} seconds**. ${w === 15 ? 'And one slip closes the menu.' : w === 60 ? 'Now it’s nearly as quick as pointing.' : ''}`
          },
          (w) =>
            columns(
              [15, 25, 40, 60].map((v) => `${v}:${(0.1 + 16 / v).toFixed(1)}`).join('|'),
              's',
              `Seconds by row height. Now: ${w} pixels`,
            ),
        ),
      ),
    ],
    [
      page(
        'Tunnels you haven’t noticed',
        `Once you know the [[steering law]], you'll find tunnels all over the screen. A volume slider that lets go when the finger slips off. A freehand selection around a face in a photo. A scroll bar two millimeters wide. A video that opens when the pointer crosses it.

Each time, the way itself has to be precise, and people slow down for the entire length. Short and narrow is bearable, and long and wide is fine. Long *and* narrow is where they give up.`,
        links(
          'Submenu row|Slider|Drawing around a face|Pressing a button',
          'A tunnel|Only an end point',
          '0>0|1>0|2>0|3>1',
          'The task|What it is',
        ),
      ),
      page(
        'Three ways out',
        `You can't change the law, but you can change the tunnel, or get rid of it. Go through what designers have come up with.`,
        parts(
          'row',
          'Wait a little=The menu stays open for a third of a second after you leave the row. Simple, but everything feels sluggish.|Watch the direction=While the pointer moves toward the submenu, nothing else opens. Macs have done this since the 1980s.|Let go of precision=A slider that has been grabbed follows the finger even when it drifts off.|No tunnel at all=Show the items in place, below their parent. Now it’s ordinary pointing.',
        ),
      ),
    ],
    [
      page(
        'The invisible triangle',
        `The best of these is hard to notice when it works. Picture a triangle from your pointer to the two left corners of the submenu. As long as you move inside it, you're obviously on your way there, and other rows stay quiet.

It turns a narrow row into a wide funnel, without changing a single pixel of the design. Most large websites with menus like this now do the same. Nobody ever thanked them, since nobody ever noticed.`,
        compare(
          'Without it=Straight across, and exactly level. 200 by 25 pixels.',
          'With it=Any way that leads to the submenu is fine.',
          strip('row|row|row|menu', [0, 1, 2]),
          code('move toward the menu?\n  yes: keep it open\n  no: follow the pointer', [1]),
        ),
      ),
    ],
  ),
  1235: lesson(
    [
      page(
        'A stopwatch for things that don’t exist',
        `Which is faster, a menu or a shortcut? A dialog with four fields or a single line to type? You could build both and test them. Or you could count.

In 1980, Stuart Card, Thomas Moran and Allen Newell noticed that practiced people take surprisingly regular times for the same small actions. A key takes this long, a click that long. Write a task as a chain of such actions, add them up, and you know roughly how long it will take. It's called the [[keystroke-level model]].`,
        beats('Delete with the mouse:M P B P B|Delete with a key:M P B K'),
      ),
      page(
        'Five letters are enough',
        `The model gets by with five kinds of actions. Go through them, and notice which one is the most expensive.`,
        parts(
          'row',
          'K=Press a key. Around 0.28 seconds for most people, 0.12 for a very good typist.|B=Click: press the button and let go. 0.2 seconds.|P=Point at something with the mouse. 1.1 seconds on average.|H=Move the hand from the keyboard to the mouse, or back. 0.4 seconds.|M=Think: decide, or remember what comes next. 1.35 seconds. It’s the largest, and it’s easily forgotten.',
        ),
      ),
    ],
    [
      page(
        'Where the thinking goes',
        `Counting clicks is easy. The hard part is knowing where people pause to think. As a rule, there's one pause before each new unit: before choosing a command, before a new field, before checking a result. Within a unit, the fingers just run.

So a phone number with ten digits is one thought and ten keys. Ten check boxes about ten different topics are ten thoughts and ten clicks. That's why a short form can take longer than a long one.`,
        beats('A phone number:M K K K K K K K|Three questions:M P B M P B M P B'),
      ),
      page(
        'Three ways to make a word bold',
        `Let's calculate one for real. The word is already selected, and the hands are on the keyboard. Go through the options.`,
        choose(
          'the menu|the toolbar button|the shortcut',
          [
            'With {}: change to the mouse, think, open “Format”, find “Bold”, and go back. **6.1 seconds**.',
            'With {}: change to the mouse, think, one click, and go back. **3.5 seconds**.',
            'With {}: think, and press two keys. **1.9 seconds**, and the hands never leave.',
          ],
          (i) => beats(['Menu:H M P B M P B H', 'Button:H M P B H', 'Shortcut:M K K'][i]),
        ),
      ),
    ],
    [
      page(
        'What it can’t tell you',
        `The model is about people who know the way and make no mistakes. It says nothing about beginners, nothing about reading, and nothing about whether anybody likes it. Real times are often off by a fifth.

For comparing two designs, that's plenty. If one needs 6 seconds and the other 12, you don't have to know whether it's really 5 or 7. And it costs a pencil and ten minutes, on a day when nothing has been built yet.`,
        versus(
          'Good for: routine tasks; comparing two designs; people who know it; before you build',
          'Not for: the first visit; reading and searching; mistakes; joy',
        ),
      ),
    ],
  ),
  1236: lesson(
    [
      page(
        'The better desk that lost',
        `Around 1990, an American phone company wanted new workstations for its operators. They had faster displays, a nicer keyboard and fewer keystrokes per call. Everyone expected to save money, since each second per call was worth about three million dollars a year.

Bonnie John, Wayne Gray and Michael Atwood calculated it first. Their model said that the new desks would be *slower*, by 0.8 seconds a call. Then came a trial with real calls over four months, and they were right.`,
        machine('Fewer keys, faster screens', 'A real phone call', '0.8 seconds more'),
      ),
      page(
        'How can less be more?',
        `During a call, several things happen at once. The caller speaks, the operator listens and types, and the computer looks something up. Follow one call.`,
        walk(
          '“May I help you?”=Only the operator speaks. Everything waits for the end of this sentence.|The caller explains=The operator already types. Whether that takes one second or two doesn’t matter, since the caller is still talking.|The card number=Now the keys wait for the caller, not the other way around.|The computer checks=The caller and the operator are waiting for a machine.|“Thank you”=One last key ends the call, with nothing to hide behind. Here, every tenth counts.',
          (i) =>
            runs(
              'Caller:- - a a a a - - -|Hands:- - k - - k - - k|Computer:- - - - - - c c -',
              [[0, 1], [2, 3], [4, 5], [6, 7], [8]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Only the longest chain counts',
        `Draw every step as a bar and connect each one to what it has to wait for. One chain from start to finish is the longest. That's the [[critical path]], and its length is the length of the whole call.

Save a second somewhere else, and nothing changes. The gap next to it just gets wider. The new desk had saved keystrokes where the caller was talking anyway, and it had moved one of them to the end, where everything was waiting for it.`,
        links(
          'Fewer keys early|One more key late',
          'Hidden behind the caller|On the longest chain',
          '0>0|1>1',
          'What changed|Where it is',
          [1],
        ),
      ),
      page(
        'Cooking follows the same rule',
        `You don't need a phone company to see it. Dinner is pasta with a sauce, and guests arrive at seven. What happens if you get faster at one of the steps?`,
        choose(
          'chop faster|boil the water in advance|buy a sharper knife|cook the sauce first',
          [
            'If you {}, dinner isn’t ready any sooner. The water needs ten minutes anyway.',
            'If you {}, you save nearly ten minutes, because everything was waiting for it.',
            'If you {}, it’s more fun, and just as late.',
            'If you {}, nothing changes. It fits into the ten minutes with the water.',
          ],
          (i) =>
            runs(
              (i === 1 ? 'Water:- - - - - -|Pasta:p p p p - -' : 'Water:w w w - - -|Pasta:- - - p p p') +
                '|Sauce:' +
                (i === 1 ? 's s s s - -' : i === 3 ? 's s s - - -' : '- s s s - -'),
            ),
        ),
      ),
    ],
    [
      page(
        'Ask before you speed something up',
        `Whenever somebody wants to make a step faster, one question decides whether it's worth it: *who is waiting for this?* If the answer is “nobody”, leave it alone and look for the step that everyone's waiting for.

There's a second trick. You can often take a step off the chain without making it any faster. Let the customer pull out the card while the items are being scanned. Load the next page while someone reads this one. Overlapping is cheaper than hurrying.`,
        steps(
          'List the steps, and what each one waits for|Find the longest chain|Overlap something on it, or make it shorter|Look again: another chain may be the longest now',
        ),
      ),
    ],
  ),
  1237: lesson(
    [
      page(
        'What’s a word?',
        `“I” is a word, and so is “internationalization”. If you count words to measure typing speed, you're also measuring the text. So everybody agreed on a trick: a word is five characters, including spaces, no matter what they are.

Count the letters, divide by five, divide by the minutes, and you have [[words per minute]]. The clock starts with the first letter, so that one doesn't count.`,
        formula('c:characters − 1|÷|w:5|÷|m:minutes|=|r:words per minute'),
      ),
      page(
        'Where do you stand?',
        `In 2018, researchers in Finland and England looked at 168,000 people who had taken a typing test online. Compare a few speeds.`,
        dial(
          'Words per minute',
          '20|36|*52|80|150',
          (v) =>
            `With {} words a minute, ${v === 20 ? 'you’re writing with a pen, or with one finger.' : v === 36 ? 'you’re an average person on a phone. A second study measured 37,000 of them.' : v === 52 ? 'you’re average on a real keyboard.' : v === 80 ? 'you could work as a professional typist.' : 'you’re talking. Nobody types a whole day at that speed.'}`,
          () => columns('pen:20|phone:36|keyboard:52|pro:80|speech:150', '', 'Words per minute'),
        ),
      ),
    ],
    [
      page(
        'Counting mistakes fairly',
        `Somebody leaves out one letter in the middle of a sentence. Compare the two texts position by position, and everything after the gap looks wrong. That's absurd, since only one key was missed.

The fair way is to ask how few changes it takes to turn one text into the other: put a letter in, take one out, or swap one. The answer is called [[edit distance]]. Spell checkers use the same idea to guess what you meant.`,
        table(
          'Asked for, t, h, e, ·, c, a, t/Typed, t, e, ·, c, a, t, –/Letter by letter, ✓, ✗, ✗, ✗, ✗, ✗, ✗/Fewest changes, ✓, + h, ✓, ✓, ✓, ✓, ✓',
        ),
      ),
      page(
        'The mistakes that disappear',
        `Most typos never make it into the final text, because people notice and correct them. If you only look at the result, you miss all that work.`,
        flip(
          'What was sent=“See you at eight.” No mistakes at all. This looks like perfect typing.',
          'What the keys say=S e e _ y u ⌫ o u … Three corrections and nine extra keys for one short sentence.',
          mock('card', 'box\np See you at eight.\nend\nmain Send'),
          chips('S|e|e|_|y|u|⌫|o|u|_|a|r|⌫|t', [6, 12]),
        ),
      ),
    ],
    [
      page(
        'Fast typists do it differently',
        `The study had a surprise. People who had never learned to type with ten fingers were often just as fast as those who had. What set the fast ones apart was that they press the next key before letting go of the last one. They also made fewer mistakes, since correcting eats up so much time.

So if you want a faster keyboard, don't start with the keys. Start with what happens after a mistake. Good autocorrection saves more seconds than any layout.`,
        story(
          'A slow typist=Press, let go, look for the next key.|A fast typist=The next key goes down while the last one is still on its way up.',
          (i) => runs(['T:t t - - - -|H:- - - h h -', 'T:t t - - - -|H:- h h - - -|E:- - e e - -'][i]),
        ),
      ),
    ],
  ),
  1238: lesson(
    [
      page(
        'Why the keys are where they are',
        `The letters on your keyboard were arranged in the 1870s for a mechanical typewriter. There are several stories about why. What's certain is that it was made for a machine with metal arms, not for people who write a hundred messages a day.

Better layouts exist. Dvorak puts the most frequent letters under the resting fingers. It never caught on, and that's a lesson in itself: when millions of people have learned something, a design that's a bit better isn't better enough.`,
        lengths(
          'QWERTY:32|Dvorak:70',
          '% of the letters on the home row',
          'For ordinary English text, roughly.',
        ),
      ),
      page(
        'When the fingers don’t play along',
        `A keyboard assumes ten fingers that do as they're told. Many people don't have that, for a day or for a lifetime. Go through who writes how.`,
        choose(
          'a broken wrist|a tremor|very little movement|a baby in one arm',
          [
            'With {}, one hand has to reach everything. A one-handed layout or speech will do for six weeks.',
            'With {}, keys get hit twice or by accident. Larger keys help, and so does ignoring very short presses.',
            'With {}, a single button may be all there is: at the cheek, the knee or the breath. That’s enough to write a book.',
            'With {}, the needs are the same as with a broken wrist. What helps a few people often helps many.',
          ],
          (i) => strip(['left|left|left|left', 'a|a?|a|a?', 'one switch', 'one thumb'][i], [0]),
        ),
      ),
    ],
    [
      page(
        'Writing with a single switch',
        `If someone can press only one button, the computer does the moving. A light walks down the rows. Press, and it walks along that row. Press again, and the letter is written. It's called [[switch scanning]].

Now each letter costs time that depends only on its place. An E in the bottom corner is a disaster, since it's the letter people need most. So the usual layouts are all wrong here, and frequency is everything.`,
        runs('Row:1 2 3|Column:- - - 1 2 3 4', [2]),
      ),
      page(
        'Making every press count',
        `At one step per second, a single letter can take five seconds. Here's what brings the time down, one idea on top of the other.`,
        walk(
          'By the alphabet=Easy to find, slow to reach. “The tea is hot” takes 80 steps.|Frequent letters first=The same sentence takes 49 steps. The order looks odd for a week and is then learned.|Suggested words=After T and E, “tea” and “tell” are offered in the first row. Many words now take three picks.|Whole phrases=“I’m in pain” and “Please turn me over” deserve a button of their own. Nobody should have to spell those.',
          (i) =>
            columns(
              [
                'Alphabet:80',
                'Alphabet:80|Frequent:49',
                'Alphabet:80|Frequent:49|Words:28',
                'Alphabet:80|Frequent:49|Words:28|Phrase:4',
              ][i],
              '',
              'Steps for one short sentence (the last two are rough)',
            ),
        ),
      ),
    ],
    [
      page(
        'Design at the edge, use it everywhere',
        `Word suggestions were in use for people with disabilities long before they came to phones. The same goes for speech output, for audiobooks and for zooming in. Extreme needs make a problem so clear that somebody finally solves it, and then it turns out that everyone had a little of the problem.

So when you test, invite people at the edge, not only people like yourself. They'll show you in ten minutes what others put up with in silence.`,
        table(
          'Made for, Today used by/word suggestions for one switch, everyone with a phone/audiobooks for blind veterans, commuters/captions for deaf viewers, people in a loud gym',
        ),
      ),
    ],
  ),
  1239: lesson(
    [
      page(
        'Nothing holds still',
        `Point at a wall with a laser, and look at the dot. It trembles, although you're holding your hand as still as you can. Sensors add their own noise. A camera that follows your fingers has a slightly different opinion about where they are, 60 times a second.

If the software passes all of this on, the pointer on the screen shivers. A small button is then hard to hit, and it looks cheap.`,
        lines(
          'Hand:5 5 5 5 5 5 5 5 5 5 5 5|Sensor:5 5.6 4.5 5.3 4.7 5.8 4.4 5.2 4.6 5.7 4.8 5.4',
          'time',
          'position',
        ),
      ),
      page(
        'The price of an average',
        `The obvious cure is to take the average of the last few values. The trembling goes away. Then you move quickly, and the pointer limps along behind you, because the average still contains where you used to be.`,
        dial(
          'Values in the average',
          '1|5|*10|20',
          (n) =>
            `With {} ${n === 1 ? 'value' : 'values'} at 60 per second, the pointer is about **${Math.round(((n - 1) / 2 / 60) * 1000)} milliseconds** behind. ${n === 1 ? 'It’s quick, and it trembles.' : n === 5 ? 'Hardly anybody notices.' : n === 10 ? 'Smooth, and it starts to feel like rubber.' : 'Perfectly calm, and no longer connected to your hand.'}`,
          (n) =>
            lines(
              'Hand:1 1 1 5 9 9 9 9 9|Pointer:' +
                (
                  {
                    1: '1 1.4 0.7 5.3 8.7 9.4 8.8 9.3 8.9',
                    5: '1 1.1 1 3.4 7.4 9 9 9 9',
                    10: '1 1 1 2.2 4.6 7 8.8 9 9',
                    20: '1 1 1 1.6 2.8 4 5.2 6.4 7.6',
                  } as Record<number, string>
                )[n],
              'time',
              'position',
            ),
        ),
      ),
    ],
    [
      page(
        'People don’t do both at once',
        `Here's the observation that solves it. When you move slowly, you see every bit of trembling, and you don't mind a small delay. When you move fast, you hate every delay, and nobody can see trembling in something that's flying across the screen.

So a good filter changes with your speed: heavy smoothing while you're slow, hardly any while you're fast. In 2012, Géry Casiez, Nicolas Roussel and Daniel Vogel published one that fits on half a page. They called it the *1€ filter*, because it's so cheap.`,
        table(
          'Your hand…, You notice, You don’t notice, So the filter/holds still, trembling, delay, smooths a lot/moves fast, delay, trembling, lets it through',
        ),
      ),
      page(
        'Two knobs, in the right order',
        `The filter has only two settings, and the authors tell you how to find good values for them. Follow the steps.`,
        walk(
          'Start calm=Set the second knob to zero. Hold your hand still, and turn the first one down until the trembling is gone.|Now move=Swing your hand from side to side. It lags badly. That’s expected.|Add agility=Turn the second knob up, bit by bit, until the lag is gone.|Check again=Hold still once more. If it trembles, you’ve turned too far.',
          (i) => balance('Calm', 'Quick', [-9, -9, 0, -1][i]),
        ),
      ),
    ],
    [
      page(
        'Smooth is not the same as right',
        `The same choice comes up far away from pointers. A heart rate on a watch, a price chart, a speech recognizer that rewrites its last words: each one has to decide between nervous and late.

Two questions help. How quickly does the real thing change? And what's worse for the person, a value that jumps, or one that's a second old? A drawing app and a bathroom scale give opposite answers, and both are right.`,
        cheat(
          'Nervous or late?',
          'Drawing with a pen: Quick comes first|Pointing at something small: Calm comes first|Heart rate on a watch: Calm, over some seconds|A warning: Quick, even if it’s sometimes wrong|If in doubt: Let the speed decide',
        ),
      ),
    ],
  ),
  1240: lesson(
    [
      page(
        'Ten seconds, two million times',
        `A supermarket chain wants shorter lines. Each store serves two thousand customers a day, and there are a thousand stores. One second less per customer adds up to more than 500 hours of work every day.

With numbers like these, everybody has ideas: faster scanners, a new keyboard, self-checkout. Each of them costs millions. And with the tools of this unit, you can say on one sheet of paper which of them will be noticed at all.`,
        formula('s:1 second|×|c:2,000 customers|×|t:1,000 stores|=|h:556 hours a day'),
      ),
      page(
        'Look first, then calculate',
        `Before any model, stand next to the till for an hour. Here's what one customer looks like, step by step.`,
        walk(
          'Scan=Eight items in eight seconds. The cashier is quick. The customer stands there and waits.|Pay=“That’s 23.40.” Now the customer starts to look for the card. The cashier waits.|Bank=The reader asks the bank. Everybody waits.|Paper=The receipt prints. Most people throw it away.|Bag=Meanwhile, the items get bagged, and nobody has waited for that so far.',
          (i) =>
            runs(
              'Cashier:s s s s b b b -|Customer:- - - - f f - -|Reader:- - - - - - r p',
              [[0, 1, 2, 3], [4, 5], [6], [7], [4, 5, 6]][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Three kinds of ideas',
        `Every proposal changes one of three things. Some make a step shorter. Some take a step away. And some move a step to a place where it runs next to something else.

The third kind is usually the cheapest and gets the least attention, since there's no new machine to show. “You can put your card in now” is a sentence on a screen. It takes the longest wait of the whole checkout and hides it behind the scanning.`,
        tiles(
          ':bolt: Shorter=A faster scanner. Expensive, and it saves less than a second.|:undo: Gone=No receipt, unless somebody asks for it.|:swap: Overlap=The card goes in while the items are scanned. The wait disappears.',
        ),
      ),
      page(
        'Write it down with letters',
        `Buttons for fruit without a barcode are a job for the keystroke-level model. A cashier has the bananas on the scale. Compare three ways to say so.`,
        choose(
          'types the code 4011|taps “Fruit”, then the picture|lets the camera suggest it',
          [
            'The cashier {} from memory. One thought and four keys: **2.5 seconds**. But it took two weeks to learn the codes.',
            'The cashier {}. Two thoughts, two taps: **5.3 seconds**. It works on the first day.',
            'The cashier {} and confirms with one tap: **2.7 seconds**, on the first day as well, as long as the camera is right.',
          ],
          (i) => beats(['Code:M K K K K', 'Pictures:M P B M P B', 'Camera:M P B'][i]),
        ),
      ),
    ],
    [
      page(
        'A page your boss will read',
        `End with a table, not with a model. One line per idea, with what it costs, what it saves, and how sure you are. Then name the one or two that you'd try first, in a single store, for a month.

And measure the thing you promised. Not how fast the scanner is, but how long one customer takes from the first beep to the goodbye. That was the lesson of the operator desks: a faster part doesn't always make a faster whole.`,
        table(
          'Idea, Saves per customer, Cost/card during the scan, 5 s, a new sentence/receipt on request, 2 s, a small update/faster bank link, 2 s, a new contract/faster scanner, 1 s, millions',
        ),
      ),
    ],
  ),
}
