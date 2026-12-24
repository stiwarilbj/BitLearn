import {
  page,
  lesson,
  walk,
  dial,
  choose,
  flip,
  parts,
  cheat,
  links,
  strip,
  table,
  cloud,
  columns,
  waffle,
  compare,
  labels,
  steps,
  ruler,
  mock,
} from '../../read/model.ts'

export default {
  1153: lesson(
    [
      page(
        'You look before you read',
        `Open a page, and your eyes are already moving. They jump to whatever is large, bright or standing on its own, and they only start reading once they've picked a spot. All of that takes less than a second, and hardly anybody notices it happening.

Designers borrow an old trick from painters to see it: they squint. The letters blur away, and what's left is the order in which things call for attention. That order has a name, [[visual hierarchy]]. Even in the blurred picture, you can still tell where the ticket button is.`,
        compare(
          'With open eyes=You read, and everything seems equally clear.',
          'With a squint=Only size, color and space are left.',
          mock(
            'phone Tonight',
            `pic.low
big Night of Drums
p Saturday, May 9, 8 pm
quiet Doors open at 7. No refunds.
gap
main Get tickets`,
          ),
          mock(
            'phone.blur Tonight',
            `pic.low
big Night of Drums
p Saturday, May 9, 8 pm
quiet Doors open at 7. No refunds.
gap
main Get tickets`,
          ),
        ),
      ),
      page(
        'Four ways to raise your voice',
        `A headline can call for attention in several ways, and size is only the best known. Try the four on the same screen and watch which word you see first.`,
        choose(
          'Size|Weight|Color|Space',
          [
            '{}: the date is simply **bigger** than everything else. It works from far away, too.',
            '{}: the same size, but **bolder**. A quiet way that’s good for lists.',
            '{}: only the date is colored. This works as long as **nothing else** is.',
            '{}: nothing changes about the letters. The date just stands **alone**.',
          ],
          (i) =>
            mock(
              'card',
              [
                'quiet Your next appointment\nbig Tuesday, 9:20\nquiet Dr. Osei, room 4\nquiet Bring your card',
                'quiet Your next appointment\np.bold Tuesday, 9:20\nquiet Dr. Osei, room 4\nquiet Bring your card',
                'quiet Your next appointment\nquiet.red Tuesday, 9:20\nquiet Dr. Osei, room 4\nquiet Bring your card',
                'quiet Your next appointment\ngap.big\nquiet Tuesday, 9:20\ngap.big\nquiet Dr. Osei, room 4\nquiet Bring your card',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When everything shouts, nothing does',
        `Every department wants its own part of a page to stand out. Marketing gets a red banner, sales a blinking price, and support a yellow box. Each wish makes sense on its own. Together, they cancel each other out, because loud only works next to quiet.

So the useful question isn't “what's important?” The answer to that is always “everything”. Ask instead: “If people see *one* thing here, what should it be?” Then turn the rest down, rather than turning that one thing up.`,
        compare(
          'Everybody got their wish=Four things shout, and the eye bounces between them.',
          'One got it=The price and the button win. The rest is there if you look for it.',
          mock(
            'phone Desk lamp',
            `alert SALE! Today only!
big Desk lamp
big.red $39
tip Free shipping!
main Buy now
danger Call us now`,
          ),
          mock(
            'phone Desk lamp',
            `pic.low
p Desk lamp, oak
big $39
quiet Ships free by Friday
gap
main Buy
quiet.center Questions? Chat with us`,
          ),
        ),
      ),
      page(
        'Same skill, different winners',
        `Which thing should win depends on what people came for. Someone at an airport and someone with an invoice both look at a screen full of numbers, but for a completely different one. Go through four of them.`,
        walk(
          'At the gate=The gate number wins. You’re walking, you have a suitcase, and you look for half a second.|In the inbox=The sender wins, then the subject. Unread ones are bold, so they win against read ones.|On an invoice=The amount and the date it’s due. Everything else is only read if something’s wrong.|On a thermostat=The temperature right now. The one you set comes second.',
          (i) =>
            mock(
              i === 0 ? 'page Departures' : i === 1 ? 'phone Inbox' : i === 2 ? 'card' : 'card',
              [
                'quiet LH 431 to Oslo\nbig Gate B22\nquiet Boarding 18:05',
                'row *Maya | *9:41\nquiet Photos from Sunday\nrule\nrow Bank | 8:12\nquiet Your statement\nrule\nrow School | Mon\nquiet Trip on Thursday',
                'quiet Invoice 2041\nbig $184.00\np Due June 30\nrule\nquiet Paper, 12 boxes\nquiet Delivery',
                'quiet.center Living room\nbig.center 68°\nquiet.center Set to 70°\npair Cooler | Warmer',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'The squint check',
        `You don't need a lab for any of this. Step back from your own screen until you can't read it anymore, or shrink it to the size of a stamp. Then answer these four questions honestly. If the first thing you notice is the logo, you've learned something.`,
        cheat(
          'Before you show a screen to anybody',
          'What’s first? One thing, and it’s the reason why people came|What’s second? The next step, usually a button|What’s too loud? Anything that wins although nobody needs it first|What’s gone? Something important that you can’t find anymore',
        ),
      ),
    ],
  ),
  1154: lesson(
    [
      page(
        'Who came with whom?',
        `Look at a party from the balcony, and you know at once who belongs together, although nobody wears a name tag. People who stand close are a group. The one at the edge is alone.

The mind does that with *everything* it sees, not only with people. A hundred years ago, psychologists in Berlin wrote down the rules it follows, and the simplest one is still the most useful for screens: whatever is close is seen as related. It's called [[proximity]].`,
        cloud(
          '1.6 6.8 A|2.3 7.4 A|2.6 6.4 A|1.9 5.9 A|6 7.6 A|6.8 7 A|6.2 6.7 A|4 2.6 A|4.7 2 A|4.9 3 A|4.1 1.8 A|3.4 2 A|9 3.6 A',
          [],
          '',
          '',
        ),
      ),
      page(
        'Five ways to say “these belong together”',
        `Closeness is the first tool, not the only one. Tap through the others. Each one is a little stronger than the last, and each one also adds a little more noise to the page.`,
        parts(
          'stack',
          'Close together=Costs nothing and adds nothing. Always try this one first.|Same look=Three blue words among black ones become one kind of thing, wherever they are. That’s why all links look alike.|Lined up=Things in a row or column are read as a list, even across a gap.|A line between=Splits two groups that can’t be moved apart, like the rows of a table.|A box around=The strongest. It even beats distance, and a page full of boxes looks like a warehouse.',
        ),
      ),
    ],
    [
      page(
        'The label that belongs to nobody',
        `Here's the most common spacing mistake on the web, and it takes one glance to see it once you know it. Both forms use the same words and the same fields. In the first one, all gaps are equal, so “City” floats halfway between two boxes.

In the second one, each label sits near its own field and far away from the one above. As a rule of thumb, the gap between groups should be at least twice the gap inside them.`,
        compare(
          'Equal gaps=You have to count to find out what goes where.',
          'Near and far=The pairs are plain to see, without a single line.',
          mock(
            'card',
            'gap\nlabel Street\ngap\nghost \ngap\nlabel City\ngap\nghost \ngap\nlabel ZIP code\ngap\nghost ',
          ),
          mock('card', 'field Street\ngap.big\nfield City\ngap.big\nfield ZIP code'),
        ),
      ),
      page(
        'Which photo is it about?',
        `The same rule decides what a caption, a price or a button *means*. Move the price of the oak lamp and see what people would pay for which one.`,
        dial(
          'The gap above the price',
          '*4|16|28',
          (n) =>
            n < 10
              ? 'With {} pixels above the price, it hangs under its own lamp. **Nobody asks.**'
              : n < 20
                ? 'With {} pixels above it, the price is **halfway** between two lamps. Some people read it as the price of the one below.'
                : 'With {} pixels above it, the price now belongs to the lamp **below**. It’s wrong, and it looks perfectly tidy.',
          (n) =>
            mock(
              'card',
              n < 10
                ? 'pic.low Oak lamp\np.bold $39\ngap.big\ngap.big\npic.low Brass lamp\np.bold $85'
                : n < 20
                  ? 'pic.low Oak lamp\ngap.big\np.bold $39\ngap.big\npic.low Brass lamp\np.bold $85'
                  : 'pic.low Oak lamp\ngap.big\ngap.big\np.bold $39\npic.low Brass lamp\np.bold $85',
            ),
        ),
      ),
    ],
    [
      page(
        'Find the groups first',
        `Before you draw anything, write down what the screen contains and put the pieces on piles, as if you were tidying a drawer. A flight has a time, a gate, a seat, a price and a baggage rule. The first three are needed on the day itself. The other two matter while booking, and only then.

Once the piles are right, most of the layout is done.`,
        links(
          'Gate|Seat|Departure|Price|Baggage rule',
          'On the day|While booking',
          '0>0|1>0|2>0|3>1|4>1',
          'What there is|When it’s needed',
        ),
      ),
    ],
  ),
  1155: lesson(
    [
      page(
        'Lines that nobody drew',
        `Hang five pictures on a wall, and people will see at once that one of them is an inch too low. Nobody measured. The eye draws a line along the upper edges on its own and notices what doesn't fit.

On a screen, the strongest of these invisible lines runs down the left side, since that's where reading starts. When headings, text and buttons share it, the eye slides down as if on a rail. This is called [[alignment]], and it's why some plain pages look so calm.`,
        compare(
          'Five edges=Each piece was placed where it looked fine.',
          'One edge=Same pieces, one line, and nothing else changed.',
          mock(
            'card',
            'h.center Weekend in Maine\nquiet.in Two nights by the sea\np.right From $240\nquiet.center Breakfast included\nlink.in See the rooms\nmain.small.right Book',
          ),
          mock(
            'card',
            'h Weekend in Maine\nquiet Two nights by the sea\np From $240\nquiet Breakfast included\nlink See the rooms\nmain.small Book',
          ),
        ),
      ),
      page(
        'Twelve columns behind the curtain',
        `Magazines have used it for decades, and most websites do, too: an invisible [[grid]] of equal columns. Twelve is popular because it can be divided in so many ways. Change how many columns each card may take up.`,
        dial(
          'Columns for one card',
          '*3|4|6|12',
          (n) => {
            const k = 12 / n
            return `If a card takes up {} of 12 columns, **${k === 1 ? 'one card fills' : k + ' cards fill'}** the row.${n === 3 ? ' Good for photos.' : n === 4 ? ' The usual number for products.' : n === 6 ? ' Text next to a picture, for example.' : ' That’s what happens to everything on a phone.'}`
          },
          (n) => strip(Array.from({ length: 12 }, (_, i) => String(Math.floor(i / n) + 1)).join('|')),
        ),
      ),
    ],
    [
      page(
        'Left, right or centered?',
        `Centered text looks festive, which is why it's on every wedding invitation. In longer texts, it gets tiring, since each line starts somewhere else and the eye has to look for it every time.

Numbers are the exception that surprises people. They belong on the *right*, so that ones stand under ones and tens under tens. Then you can see which amount is the largest without reading a single one.`,
        compare(
          'Numbers on the left=The longest number looks like the biggest one.',
          'Numbers on the right=Digits of the same value stand in a column.',
          mock('card', 'h Expenses\np 1,204.50\np 88.00\np 9,310.00\np 412.75'),
          mock('card', 'h Expenses\np.right 1,204.50\np.right 88.00\np.right 9,310.00\np.right 412.75'),
        ),
      ),
      page(
        'The ruler and the eye disagree',
        `Sometimes, a thing is exactly in the middle and still looks wrong. Then trust your eyes, because that's what everybody else will use. Three classic cases:`,
        walk(
          'The play button=A triangle has most of its weight on the flat side. If it’s centered by its corners, it seems to hang to the left, so designers push it a little to the right.|A circle next to a square=With the same height, the circle looks smaller. Its edge only touches the top at one point. Round symbols are therefore drawn slightly larger.|Text in a button=Letters like g and p hang down, and most words don’t have any. The exact middle therefore often looks a hair too low.',
          (i) =>
            mock(
              'card',
              [
                'pic.low\nsigns.center :play:\nquiet.center A nudge to the right',
                'signs.center :circle: | :square: | :circle:',
                'main Save\nmain Apply',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Fewer edges',
        `When a page looks messy and you can't say why, count its left edges. A tidy one gets by with two or three. Here's the order in which it pays to clean up.`,
        steps(
          'Pick one main edge on the left|Move headings, text and buttons onto it|Put a second edge only where something is part of something else|Set numbers on the right|Check with your eyes, not with the ruler',
        ),
      ),
    ],
  ),
  1156: lesson(
    [
      page(
        'Paying for nothing',
        `A jeweler puts a single ring in the shop window. The bargain store next door puts out eight hundred things. Before you've read any price, you know which shop is more expensive, and it's the *empty* space that told you.

Empty space on a page is called [[white space]], even if it's blue. It isn't left over. It gives things weight, keeps groups apart, and lets a reader find the way back to their line.`,
        compare(
          'Full=Everything is there, and nothing is seen.',
          'Empty=One thing is there, so it must matter.',
          mock(
            'card',
            'h.tight Rings\nrow.tight Gold | $120\nrow.tight Silver | $40\nrow.tight Steel | $15\nrow.tight Copper | $12\nrow.tight Brass | $9\nrow.tight Wood | $6\nmain.small Buy now',
          ),
          mock('card', 'gap.big\nh.center The gold ring\ngap\nquiet.center Made to order\ngap.big'),
        ),
      ),
      page(
        'Breathe in, one step at a time',
        `Watch what space alone does to a message. No letter gets bigger here, no color changes, and nothing is removed.`,
        walk(
          'Crammed=Name, time and text form one gray block. You have to read it to understand it.|Space between messages=Now you see that there are three. Counting them takes no effort.|Space around the text=The words let go of the edge, and the list becomes calm.',
          (i) =>
            mock(
              i === 2 ? 'card' : 'card',
              [
                'p.tight.bold Ines, 9:41\nquiet.tight The key is under the mat.\np.tight.bold Tom, 9:20\nquiet.tight Running ten minutes late.\np.tight.bold Dad, 8:55\nquiet.tight Did you call the bank?',
                'p.tight.bold Ines, 9:41\nquiet.tight The key is under the mat.\ngap\np.tight.bold Tom, 9:20\nquiet.tight Running ten minutes late.\ngap\np.tight.bold Dad, 8:55\nquiet.tight Did you call the bank?',
                'gap\np.bold.in Ines, 9:41\nquiet.in The key is under the mat.\ngap.big\np.bold.in Tom, 9:20\nquiet.in Running ten minutes late.\ngap.big\np.bold.in Dad, 8:55\nquiet.in Did you call the bank?\ngap',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Spacing with a system',
        `If every gap is chosen by feel, you end up with 13, 15, 17 and 22 pixels on the same page. Nobody can name the problem, but it looks restless. That's why teams agree on a few sizes and use nothing else.

Many take steps of 8 pixels, with 4 for tight spots. The numbers aren't magic. What helps is that two gaps are now either the same or *clearly* different, and that nobody has to discuss 15 against 17 ever again.`,
        ruler(
          '4:icon to word|8:label to field|16:field to field|32:part to part|64:end of page',
          'pixels',
          true,
        ),
      ),
      page(
        'Not every page should be airy',
        `Space has a price: less fits on the screen. For a shop window that's fine. Someone who compares three hundred orders a day would hate it. Choose who's looking.`,
        choose(
          'First-time visitor|Accountant|Nurse at night',
          [
            'A {} needs calm. **One message per screen** and lots of room around it.',
            'An {} scans the same table all day long. Rows can be **close together**, with thin lines and no pictures.',
            'A {} is in a hurry and tired. **A few large values** with plenty of space between them, so that nobody reads the wrong row.',
          ],
          (i) =>
            mock(
              'card',
              [
                'gap.big\nh.center Your garden, planned\nquiet.center Ten minutes, no account\ngap\nmain Start',
                'row.tight 10231 | 84.00\nrow.tight 10232 | 1,250.00\nrow.tight 10233 | 17.90\nrow.tight 10234 | 430.00\nrow.tight 10235 | 66.10\nrow.tight 10236 | 92.75',
                'quiet Bed 4\nbig 38.9°\ngap.big\nquiet Bed 5\nbig 36.7°',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'When something has to go',
        `“There's no room for space” usually means that there's too much on the page. Then don't make the gaps smaller. Go through this list instead, from top to bottom, and stop as soon as it breathes.`,
        cheat(
          'Making room',
          'Delete: Does anybody miss it if it’s gone for a week?|Say it once: The heading often repeats what the picture shows|Fold: Details that one person in ten needs go behind a link|Split: Two short screens beat a crowded one|Shrink: Only now, and never the main thing',
        ),
      ),
    ],
  ),
  1157: lesson(
    [
      page(
        'The best type goes unnoticed',
        `If somebody says “what a lovely font”, they've stopped reading. Good type carries you through a text without ever getting in the way, like good light in a room.

Most of that doesn't depend on the font at all. It's set by three numbers: how big the letters are, how long a line is, and how much room there is between two lines. All three belong together. Change one, and the other two may need another look.`,
        compare(
          'Three numbers wrong=Small letters, tight lines, all the way to the edge.',
          'Three numbers right=The same words and the same font.',
          mock(
            'card',
            'quiet.tight The last bus leaves at 11:40 from the stop behind the library, not from the main road.\nquiet.tight If it’s full, the driver calls a second one, which takes about ten minutes.',
          ),
          mock(
            'card',
            'p The last bus leaves at 11:40 from the stop behind the library.\ngap\np If it’s full, a second one comes after ten minutes.',
          ),
        ),
      ),
      page(
        'How long is a line?',
        `At the end of each line, the eye has to jump back and find the start of the next one. The longer the way, the more often it lands on the wrong line. Very short lines tear every sentence apart. Look for the comfortable part in between.`,
        dial('Characters in a line', [20, 140, 120, 10], (n) =>
          n < 45
            ? 'With {} characters, the eye turns around **all the time**, and sentences fall to pieces. Fine for a caption.'
            : n <= 75
              ? 'With {} characters, reading feels easy. Books have used about **45 to 75** for a long time.'
              : n <= 95
                ? 'With {} characters, it still works if there’s **more room between the lines**.'
                : 'With {} characters, the way back is so long that you **lose the line**. This happens when text fills a wide monitor.',
        ),
      ),
    ],
    [
      page(
        'Bigger in steps, not in crumbs',
        `Suppose the text is 16 pixels and the heading is 18. Is that a heading, or a mistake? Small differences look like accidents. A [[type scale]] fixes this: start with the text size and multiply by the same number for each level.

With a factor of 1.4, you get 16, 22, 31 and 44. Four sizes are enough for almost any app. If you need a fifth one, first check whether bold would do.`,
        columns(
          'Small print:12|Text:16|Heading:22|Title:31|Big number:44',
          'px',
          'Each step is about 1.4 times the last',
        ),
      ),
      page(
        'A page of text is scanned first',
        `Hardly anybody reads a web page word by word. People jump from heading to heading, catch the first words of a few lines, and stop where something fits. See what that means for the same text.`,
        flip(
          'A wall=Everything’s in there, and nobody will find the time of the last bus. You’d have to read it all.',
          'A page you can scan=The headings answer “is it in here?” before anybody reads. The first word of each line carries the meaning.',
          mock(
            'card',
            'quiet We’re happy to announce that our night buses now run on weekends, too. They leave from the library at 11:40 and midnight, cost the usual fare, and take dogs if they’re on a leash. On holidays, they don’t run.',
          ),
          mock(
            'card',
            'h.small Night buses on weekends\nrow Leave | 11:40, 12:00\nrow From | Library\nrow Fare | As usual\nrow Dogs | On a leash\nrow Holidays | No service',
          ),
        ),
      ),
    ],
    [
      page(
        'Numbers to start from',
        `None of these is a law. They're a good first guess for text on a screen, and after that, a real person at arm's length decides. One thing isn't up for debate, though: readers must be able to make the text larger, and your page has to cope with it.`,
        cheat(
          'Text that reads well',
          'Size: 16 pixels or more for anything longer than a label|Line length: About 45 to 75 characters|Line height: Around 1.5 times the size, a bit less for headings|Fonts: One is plenty, two are a lot|Capitals: FINE FOR TWO WORDS, tiring for a sentence|Contrast: Dark gray on white, not light gray',
        ),
      ),
    ],
  ),
  1158: lesson(
    [
      page(
        'Color is a promise',
        `If a blue word opens a page once, people will try to click on every blue word from then on. They've learned your rule, although nobody explained it. A color that means “you can press this” in one place and “nice heading” in another breaks that promise.

That's why it helps to give each color a job, and to give most of the page no color at all. A common mix is a lot of white and gray, some dark text, and one strong color for the main action.`,
        labels(
          'stack',
          'Gray and white=The room itself: background, lines, boxes. About nine tenths of the screen.|Dark=Everything that’s read.|One strong color=Everything that can be pressed, and nothing else.|Red, yellow, green=Only for news: broken, careful, done.',
        ),
      ),
      page(
        'Red doesn’t mean the same to everyone',
        `Colors carry meanings that depend on the place and the trade. Pick an audience and see what red says to it.`,
        choose('A driver|An accountant|A trader in Shanghai|A bride in Delhi', [
          'To {}, red means **stop**.',
          'To {}, red numbers are **losses**.',
          'To {}, red means that prices are **rising**. Green is for falling ones.',
          'To {}, red stands for **luck and joy**. It’s the classic color of the wedding dress.',
        ]),
      ),
    ],
    [
      page(
        'One in twelve men',
        `Take a full classroom with twelve boys. On average, one of them has trouble telling certain colors apart, mostly reds and greens. Among girls, it's about one in two hundred. These numbers are for people with roots in Northern Europe. Elsewhere, they're lower.

[[Color blindness]] rarely means seeing in gray. It means that a ripe and an unripe tomato have nearly the same color, and so do “paid” and “overdue”, if the color is all you gave them.`,
        waffle('Sees reds and greens apart:11|Mixes them up:1'),
      ),
      page(
        'Never color alone',
        `The cure is easy: say it twice. Whatever a color tells people should also be told by a word, a symbol, a position or a pattern. Go through three repairs.`,
        walk(
          'A status dot=Add the word. “Late” in red works for everybody, even on a black and white printout.|A form with a mistake=A red frame alone is easy to miss. A symbol and a sentence below the field aren’t.|A line chart=Write the name at the end of each line. Then nobody has to carry a color over to a legend and back.',
          (i) =>
            mock(
              'card',
              [
                'signs :warn: Late | :check: On time\nrow Bus 12 | !Late\nrow Bus 15 | On time',
                'field Email | anna@post | Something’s missing after “post”',
                'bar 80 | Rent\nbar 45 | Food\nbar 20 | Phone',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Design in gray first',
        `A useful habit: build the whole screen in black, gray and white, and only then add color. If you can't find the main button without color, the problem lies in size or position, and paint would merely hide it.

After that, color can do what it does best. It makes a finished order visible at once.`,
        table(
          'Step, What you decide, What you leave alone/1, Size and position, Color/2, Gray tones, Color/3, One color for actions, The rest stays gray/4, Red and green for news, Everything else',
        ),
      ),
    ],
  ),
  1159: lesson(
    [
      page(
        'What does the heart do?',
        `A trash can means “delete”. A magnifying glass means “search”. After that, it gets difficult faster than most designers think. A heart may mean “I like this”, “save it for later”, “add to my list” or, in a fitness app, “pulse”.

A symbol is quick to find once you *know* it. It's a poor way to explain something new. So if there's room for a word, put the word next to it. If there's only room for one of the two, take the word.`,
        compare(
          'Symbols alone=Four riddles. People press one and hope that nothing breaks.',
          'With words=Same symbols, same space, no riddle.',
          mock('phone', 'pic\ntabs.low :heart: | :share: | :download: | :user:'),
          mock('phone', 'pic\ntabs.low :heart: Saved | :share: Send | :download: Offline | :user: Me'),
        ),
      ),
      page(
        'Does the picture earn its place?',
        `Every picture costs space and loading time, so it should *do* something. Tap the four kinds. One of them is mostly there because the page looked empty.`,
        parts(
          'grid',
          'It shows the thing=The apartment, the shoe, the dent in the car door. People look at these longest, and want to zoom in.|It explains=A drawing of where the fuse box is saves you three paragraphs.|It sets a mood=A quiet lake for a sleep app. Fine at the top, tiring on every page.|It fills a hole=Smiling people in an office who don’t work there. Visitors have learned to look past them.',
        ),
      ),
    ],
    [
      page(
        'Pick the chart by the question',
        `A chart answers one question at a glance, and the question decides which chart it has to be. If you begin with “let's do a pie”, you're starting at the wrong end.

Length is what the eye compares best. Angles and areas are much harder. That's why plain bars win so often, even if they look a bit boring in the meeting.`,
        links(
          'Which is more?|How did it change?|How much of all?|Do they go together?',
          'Bars|A line|One bar, split up|Dots',
          '0>0|1>1|2>2|3>3',
          'The question|The chart',
        ),
      ),
      page(
        'A chart that lies without a false number',
        `Two shops, 940 and 980 visitors. Every number below is correct. Drag the point where the axis starts, and see how a small difference turns into a landslide.`,
        dial(
          'The axis starts at',
          '*930|900|700|0',
          (n) =>
            `If the axis starts at {}, the second bar is **${((980 - n) / (940 - n)).toFixed(1)} times** as long as the first.${n === 0 ? ' Now the picture says what the numbers say: they’re nearly equal.' : n === 930 ? ' It looks as if shop A should close.' : ''}`,
          (n) => columns(`Shop A:${940 - n}|Shop B:${980 - n}`, '', `Visitors above ${n}`),
        ),
      ),
    ],
    [
      page(
        'Say it in the title',
        `Most charts are called something like “Visitors by month”. That's what's in it, not what it says. If the title carries the message, people know what to look for, and they can check whether it's true.

Here's a small list for the next chart you draw.`,
        cheat(
          'A chart people get at once',
          'Title: The message, such as “Mondays are twice as busy”|Axis: Bars start at zero, always|Labels: Next to the line or bar, not in a legend far away|Color: Gray for all, one color for the bar you talk about|Decimals: None, unless somebody needs them',
        ),
      ),
    ],
  ),
  1160: lesson(
    [
      page(
        'The screen at the front desk',
        `At a small clinic, one screen shows who's here and who's next. It was built by the company that sells the calendar, and it can do everything. The staff still write names on sticky notes.

Mila sits there in the mornings. While she's on the phone, she looks at the screen for a second or two and has to know one thing: who goes in next? Twice this month, the wrong person was called. Look at the screen the way she does, from the side and in a hurry.`,
        mock(
          'page Front desk',
          `p.tight.red ANNA KOWALSKI 9:20 RM 2 FILE K-20417 HERE
p.tight.red BEN ORTIZ 9:40 RM 1 FILE O-11873 LATE
p.tight.red CHLOE PARK 10:00 RM 2 FILE P-30092 HERE
p.tight.red DEV SHAH 10:20 RM 3 FILE S-20555 HERE
pair Save | Print | Export | Close`,
        ),
      ),
      page(
        'Find the trouble, tool by tool',
        `You know enough by now to say *why* this screen fails, not only that it does. Tap each tool from this unit and see what it finds.`,
        parts(
          'grid',
          'Squint=Four equal gray bars. Nothing says “this one’s next”.|Groups=Time, name and file number stick together as if they were one word.|Edges=Nothing below each other lines up, so you can’t run down a column.|Type=All capitals take longer to read, and here, they’re everywhere.|Color=Everything’s red, so red doesn’t mean anything anymore.|Need=File numbers are for the archive. Nobody at the desk has ever read one aloud.',
        ),
      ),
    ],
    [
      page(
        'Start with the glance',
        `The temptation is to improve all of it a little. It's better to ask what Mila needs in her one second and to build the screen around that. The next patient gets big. Those after that become a quiet list in columns. Everything else moves to a page of its own, where the archive can find it.

Nothing on the new screen is new. It's the same data with an opinion about what matters.`,
        mock(
          'page Front desk',
          `quiet Next #1
big Anna Kowalski
row Room 2 | 9:20
rule
row Ben Ortiz, 9:40 | !Late #2
row Chloe Park, 10:00 | Here
row Dev Shah, 10:20 | Here
link All details`,
        ),
      ),
      page(
        'One change at a time',
        `Follow the repair in four steps. After each one, ask yourself whether you'd call the right person after a one-second look.`,
        walk(
          'Drop what nobody reads=The file numbers leave, and so do the capitals. It’s still a list, but it’s a list of people.|Line it up=Names, times and rooms get their own columns. Now you can run down one of them.|Raise the next one=Anna is three times as big as the rest. This is the change that ends the mix-ups.|Give red a job=Only somebody who’s late is red. You notice Ben because nothing else is colored.',
          (i) =>
            mock(
              'page Front desk',
              [
                'p.tight Anna Kowalski 9:20 room 2 here\np.tight Ben Ortiz 9:40 room 1 late\np.tight Chloe Park 10:00 room 2 here\np.tight Dev Shah 10:20 room 3 here',
                'row Anna Kowalski | 9:20 | Here\nrow Ben Ortiz | 9:40 | Late\nrow Chloe Park | 10:00 | Here\nrow Dev Shah | 10:20 | Here',
                'quiet Next\nbig Anna Kowalski\np 9:20, room 2\nrule\nrow Ben Ortiz | 9:40 | Late\nrow Chloe Park | 10:00 | Here',
                'quiet Next\nbig Anna Kowalski\np 9:20, room 2\nrule\nrow Ben Ortiz | 9:40 | !Late\nrow Chloe Park | 10:00 | Here',
              ][i],
            ),
        ),
      ),
    ],
    [
      page(
        'Talking about a screen',
        `In a meeting, “I don't like the red” starts a fight about taste. “Everything's red, so Mila can't see who's late” ends one. Good criticism names a person, what they're trying to do, and what gets in the way. You'll need that sentence for the rest of this course, and in every design interview.`,
        table(
          'Instead of, Say/It looks cluttered, Mila can’t find the next name in one second/Make it pop, The next patient should be seen first/I’d use blue, Red has to mean late so it can’t mean anything else/Users won’t get it, Three of five people called the wrong name',
        ),
      ),
    ],
  ),
}
